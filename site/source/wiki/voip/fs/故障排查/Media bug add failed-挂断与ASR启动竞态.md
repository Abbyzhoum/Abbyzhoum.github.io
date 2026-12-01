---
title: Media bug add failed-挂断与ASR启动竞态
date: '2026-07-15 17:28:29'
permalink: voip/fs/故障排查/Media-bug-add-failed-挂断与ASR启动竞态/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - 故障排查
updated: '2026-07-15 17:28:29'
collection: {profile: wiki, id: voip}
---

# Media bug add failed - 挂断与 ASR 启动竞态

## 问题现象

IVR 通话日志中出现报错：

```
[ERR] switch_core_media_bug.c:832 Cannot establish media. Media bug add failed.
```

报错出现在 `play_and_detect_speech` / `detect_speech` 启动 ASR 检测、挂 `detect_speech` 这个 media bug 的过程中。

**结论**：这是一个**良性的挂断竞态**（hangup 与 media bug add 竞态），不是配置或代码 bug，通常无需处理。

---

## 日志

### 关键报错

```
2026-07-15 08:58:11.874033 [NOTICE] sofia.c:1065 Hangup sofia/external/913900000011@192.168.10.38:18627 [CS_EXECUTE] [NORMAL_CLEARING]
2026-07-15 08:58:11.874033 [ERR] switch_core_media_bug.c:832 Cannot establish media. Media bug add failed.
```

> 注意：Hangup NOTICE 在 `[ERR]` 之前（同一毫秒 11.874），说明挂断先被处理，media bug add 随后才执行。

### 关键时间线（全部发生在 08:58:11 这一秒）

| 时刻 | 事件 |
|------|------|
| 11.734 | 远端 200 OK，呼叫被应答，Callstate `EARLY → ACTIVE` |
| 11.794 | `transfer(6001)` 走 dialplan：`answer()` + `park()`；`Correct audio ip/port confirmed`（媒体正常） |
| 11.854 | 执行 `play_and_detect_speech` → `detect_speech` → `switch_ivr_detect_speech_init` |
| 11.874 | `mod_unimrcp` asr_open 完成（`RECOGNIZER channel is ready`） |
| 11.874 | 收到 BYE，`Hangup ... [CS_EXECUTE] [NORMAL_CLEARING]` |
| 11.874 | `switch_core_media_bug_add("detect_speech")` 失败 → 报错 |

### 完整日志片段

```
08:58:11.734033 [NOTICE] sofia.c:8672 Channel [sofia/external/913900000011@192.168.10.38:18627] has been answered
08:58:11.734033 [DEBUG] switch_channel.c:3950 (...) Callstate Change EARLY -> ACTIVE
08:58:11.794037 [DEBUG] switch_rtp.c:7934 Correct audio ip/port confirmed.
08:58:11.854034 [INFO] switch_ivr_async.c:4925 [CMD_SOURCE] play_and_detect_speech: file=silence_stream://250, engine=unimrcp:jd-mrcp-6, grammar={...}jietong
08:58:11.854034 [INFO] switch_ivr_async.c:5560 [CMD_SOURCE] detect_speech: mod_name=unimrcp:jd-mrcp-6, ...
08:58:11.854034 [INFO] mod_unimrcp.c:3183 asr_handle: name = unimrcp, codec = (null), rate = 8000, param = jd-mrcp-6
08:58:11.874033 [DEBUG] mod_unimrcp.c:1904 (ASR-793468) RECOGNIZER channel is ready, codec = LPCM, sample rate = 8000
08:58:11.874033 [NOTICE] sofia.c:1065 Hangup sofia/external/913900000011@192.168.10.38:18627 [CS_EXECUTE] [NORMAL_CLEARING]
08:58:11.874033 [ERR]   switch_core_media_bug.c:832 Cannot establish media. Media bug add failed.
08:58:11.874033 [DEBUG] mod_unimrcp.c:929 (ASR-793468) Waiting for MRCP session to terminate
```

---

## 原因

### 失败机制

`switch_ivr_detect_speech_init`（`switch_ivr_async.c:5417`）内部的执行顺序：

```c
switch_core_asr_open(...);   // 5441 —— 耗时（建 MRCP 会话）
...
status = switch_core_media_bug_add(session, "detect_speech", ...);  // 5460 ← 失败点
```

ASR open 花了约 20ms（11.854 → 11.874）。在这 20ms 窗口里，对端发来了 BYE，channel 已经进入 hangup。等代码执行到 `switch_core_media_bug_add` 时，channel 已经是挂断态：

- `switch_channel_media_ready(channel)` → false（channel 已有 `hangup_cause` / state 不满足 ready 条件）
- `switch_channel_pre_answer(channel)` → 非 SUCCESS（`switch_channel.c:3641`：`if (channel->hangup_cause || channel->state >= CS_HANGUP) return SWITCH_STATUS_FALSE`）

两步都失败 → 打印 `Cannot establish media. Media bug add failed.` 并 `return SWITCH_STATUS_FALSE`。

### 根本原因

这通电话应答后约 140ms 就挂断了（应答 11.734 → 挂断 11.874，`NORMAL_CLEARING`）。对端（或 A-leg 主叫）在 IVR 刚开始启动 ASR 检测、正在挂 `detect_speech` 这个 media bug 的瞬间挂断了电话。

媒体此前一直正常（`Correct audio ip/port confirmed`、PCMA 协商成功、录音 bug 也已挂上）。报错只是 ASR 准备好之后，试图往一个已经开始挂断的 channel 上挂 tap bug 时，理所当然地失败了——**不是 unimrcp 或媒体协商问题**。

---

## 修复

**通常不需要处理**，属于正常的边界情况（挂断与 ASR 启动竞态），对业务无影响。

---

## 验证

确认是否为该竞态模式：扫描日志中这条 `[ERR]`，检查它是否都紧跟一条**同 UUID** 的 `Hangup ... [NORMAL_CLEARING]`。

```bash
# 1. 列出所有报错及其 UUID
grep "Cannot establish media. Media bug add failed." freeswitch.log*

# 2. 针对报错的 UUID，确认前一行是否为同 UUID 的 Hangup NORMAL_CLEARING
grep <UUID> freeswitch.log* | grep -E "Hangup|Media bug add failed"
```

判断标准：
- 每条 `[ERR]` 都紧跟同 UUID 的 `Hangup [NORMAL_CLEARING]`（毫秒级间隔）
- 且 `detect_speech` / `asr_open` 在 Hangup 之前

满足以上两点即可确认是挂断竞态，**而非**媒体协商或 unimrcp 故障。

---

## RFC

若希望日志更干净，可在源码处对「channel 已 hangup」的情况降级为 DEBUG 而非 ERR：

- `switch_ivr_async.c:5460`（`switch_core_media_bug_add` 调用点）
- `switch_core_media_bug.c:832`（报错打印点）

示例修改：

```c
if (!switch_channel_media_ready(session->channel)) {
    if (switch_channel_pre_answer(session->channel) != SWITCH_STATUS_SUCCESS) {
        if (switch_channel_ready(session->channel)) {  // 真·异常才打 ERR
            switch_log_printf(..., SWITCH_LOG_ERROR, "Cannot establish media. Media bug add failed.\n");
        } else {
            switch_log_printf(..., SWITCH_LOG_DEBUG, "Media bug add skipped, channel is hanging up.\n");
        }
        return SWITCH_STATUS_FALSE;
    }
}
```

这样像本案例这种「挂断竞态」就不会再以 `[ERR]` 噪音出现，而真正的媒体建立失败仍会高亮。

---

## 相关文档

- [RECOGNIZE组装MRCPv2失败-vendor头超长](voip/fs/故障排查/RECOGNIZE组装MRCPv2失败-vendor头超长/) — 其他 ASR/MRCP 报错
- [MRCP头字段超1024上限-vendor-specific膨胀](voip/fs/故障排查/MRCP头字段超1024上限-vendor-specific膨胀/) — 其他 MRCP 报错
