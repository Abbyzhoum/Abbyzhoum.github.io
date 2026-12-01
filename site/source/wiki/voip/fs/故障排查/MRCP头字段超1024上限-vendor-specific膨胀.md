---
title: MRCP头字段超1024上限-vendor-specific膨胀
date: '2026-06-29 10:29:14'
permalink: voip/fs/故障排查/MRCP头字段超1024上限-vendor-specific膨胀/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - MRCP
  - 故障排查
updated: '2026-06-29 10:29:14'
collection: {profile: wiki, id: voip}
---

# MRCP 头字段超 1024 上限：vendor-specific 膨胀触发静默丢弃

> **涉及日志**（ASR-222953 / session `859c5c10-9c00-4c35-ad02-9a153b43af6c` / 主叫 13900000007 / 2026-06-16 17:14:56）
>
> ```log
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [INFO] mod_unimrcp.c:3725 (ASR-222953) [RESPONSE_TRACE] DEFINE-GRAMMAR COMPLETE, current_state=2 before state change
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:1583 (ASR-222953) PROCESSING ==> READY
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2571 (ASR-222953) Disabling all grammars
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2530 (ASR-222953) Enabling grammar 52c0767d-1cf3-4726-abeb-e04fe0135d63
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [INFO] mod_unimrcp.c:3368 (ASR-222953) [RECOGNIZE_DEBUG] recog_asr_load_grammar calling recog_channel_start
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [INFO] mod_unimrcp.c:2230 [CMD_TRACE] recog_channel_start ENTER: current_state=1, state_recog_processed=0
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2905 (ASR-222953) (vendor-specific value) com.jd.tenantId: sip.example.internal
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2909 (ASR-222953) creating vendor specific pair array
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2905 (ASR-222953) (vendor-specific value) com.jd.calltype: inbound
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2905 (ASR-222953) (vendor-specific value) com.jd.tel: 13900000007
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2905 (ASR-222953) (vendor-specific value) com.jd.callee: 811599511800000
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2893 (ASR-222953) "recognition-timeout": "40000ms"
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2905 (ASR-222953) (vendor-specific value) com.jd.e2eExt: eyJpbnN0cnVjdGlvbiI6InBhcmtJVlIiLCJjb21tYW5kIjoicGhvbmVDaGVjayIsInR5cGUiOiJwaW4iLCJ2YWx1ZSI6IiJ9
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2893 (ASR-222953) "sensitivity-level": "5"
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2893 (ASR-222953) "confidence-threshold": "0.5"
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2893 (ASR-222953) "start-input-timers": "false"
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2893 (ASR-222953) "no-input-timeout": "7000ms"
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2905 (ASR-222953) (vendor-specific value) com.jd.usertouser: eyJVU0VSX0lEIjoiSkQtd2RkTk5aWG1JT0pER2oiLCJVU0VSX1RZUEUiOiJKRF9VU0VSIiwiUk9CT1RfSVZSX1ZETiI6IjAxMTAwNDAwMSIsIlNLSUxMX0dST1VQX0lEIjoiMDExMDA0MDAxIiwiT05MSU5FX0RJQUxPR19JRCI6IjIxMDMwMTIwMjk2MTAwMTEwMDIyNjE4MTUyNjYwNDE4NTYiLCJDQUxMX0lOX1RZUEUiOiJXQUlURVJfV0VCQ0FMTF9PTkxJTkVfVFJBTlNGRVIifQ==
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2905 (ASR-222953) (vendor-specific value) com.jd.caller: 13900000007
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2893 (ASR-222953) "speech-incomplete-timeout": "100ms"
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2905 (ASR-222953) (vendor-specific value) com.jd.transferv2: eyJrZXkiOiJwYXJrIiwidHlwZSI6InBob25lQ2hlY2siLCJ2YWx1ZSI6InRydWUifQ==
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2893 (ASR-222953) "speech-complete-timeout": "100ms"
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [DEBUG] mod_unimrcp.c:2905 (ASR-222953) (vendor-specific value) com.jd.sid: 859c5c10-9c00-4c35-ad02-9a153b43af6c
> 859c5c10-9c00-4c35-ad02-9a153b43af6c 2026-06-16 17:14:56.275382 95.13% [INFO] mod_unimrcp.c:2365 (ASR-222953) [RECOGNIZE_DEBUG] Sending RECOGNIZE request to MRCP server
> 2026-06-16 17:14:56.275382 95.13% [INFO] mrcp_client_session.c:393 (ASR-222953) Receive App MRCP Request RECOGNIZE ASR-222953 <00e750a096364f67>
> 2026-06-16 17:14:56.275382 95.13% [INFO] mrcp_client_session.c:633 (ASR-222953) Send MRCP Request ASR-222953 <00e750a096364f67@speechrecog> [11]
> 2026-06-16 17:14:56.275382 95.13% [INFO] mrcp_client_connection.c:541 (ASR-222953) Send MRCPv2 Data 192.168.2.21:48694 <-> 192.168.159.139:7203 [388 bytes]   ★ 实际只发了 388 B
> MRCP/2.0 388 RECOGNIZE 11
> Channel-Identifier: 00e750a096364f67@speechrecog
> Content-Type: text/uri-list
> Cancel-If-Queue: false
> Recognition-Timeout: 40000
> Sensitivity-Level: 5.0
> Confidence-Threshold: 0.5
> Start-Input-Timers: false
> No-Input-Timeout: 7000
> Speech-Incomplete-Timeout: 100
> Speech-Complete-Timeout: 100
> Content-Length: 44
>
> session:52c0767d-1cf3-4726-abeb-e04fe0135d63
> 2026-06-16 17:14:56.275382 95.13% [INFO] mrcp_client_connection.c:646 () Receive MRCPv2 Data 192.168.2.21:48694 <-> 192.168.159.139:7203 [84 bytes]
> MRCP/2.0 84 11 200 IN-PROGRESS
> Channel-Identifier: 00e750a096364f67@speechrecog
> ```
>
> **关键观察**：`mod_unimrcp.c:2905` 系列日志显示 vendor-specific 头（`com.jd.*`）全部被处理并装入 pair array；但 `mrcp_client_connection.c:541 Send MRCPv2 Data [388 bytes]` 实际发送的报文里**只有基础 MRCP 头**（Channel-Identifier / Content-Type / Recognition-Timeout / Sensitivity-Level / Confidence-Threshold / Start-Input-Timers / No-Input-Timeout / Speech-Incomplete-Timeout / Speech-Complete-Timeout / Content-Length），**没有任何 `com.jd.*` 头**——vendor 头在 `mod_unimrcp` → `mrcp_client_connection` 链路上被静默丢弃。ASR server 只收到 388 B 的基础 RECOGNIZE，因此也拿不到 `tenantId / usertouser / e2eExt / transferv2` 等业务上下文。

---

## 0. 原因分析

| 项目 | 值 |
|---|---|
| 故障现象 | vendor 头在客户端侧被**静默丢弃**，server 收到的 RECOGNIZE 缺业务上下文 |
| 爆点位置 | `mrcp_client_connection.c:541` 实际下发报文（388 B，无 vendor 头） |
| mod_unimrcp 侧行为 | `mod_unimrcp.c:2905` 全部 vendor 头已装入 pair array（无报错） |
| mrcp_client_connection 侧行为 | 序列化时报文超过默认发送缓冲，**静默截断** vendor 头 |
| 根因 | UniMRCP 客户端**连接级发送缓冲（connection tx buffer）默认 1024 B**；登录态下 9 个 `com.jd.*` vendor 头累计体积突破该默认值 |
| 触发场景 | 登录态用户（`usertouser` 长 + `e2eExt` + `transferv2`），游客态不触发 |
| 与 [RECOGNIZE组装MRCPv2失败-vendor头超长](voip/fs/故障排查/RECOGNIZE组装MRCPv2失败-vendor头超长/) 的区别 | 该案例是直接组装失败 + `status = 407`；本案例是静默丢弃，请求仍发但被截断 |
| 修复 | 扩大 `connection-tx-buffer-size` 到 4096 |

### 0.1 为什么 mod_unimrcp 装入了却发不出去

`mod_unimrcp` 与 `mrcp_client_connection` 是两层：
- **mod_unimrcp**（FS 模块层）按 `play_and_detect_speech` 的参数逐条装入 vendor pair array，**不做体积校验**
- **mrcp_client_connection**（UniMRCP 客户端层）把 pair array 序列化为字节流时，受 `connection-tx-buffer-size` 默认 1024 B 限制；超长时**静默丢弃超出部分**（不报错、不警告），导致 server 收到的是被截断的报文

### 0.2 为什么 server 仍然返回 200 IN-PROGRESS

server 收到的 388 B 报文本身是**合法完整的 MRCPv2 RECOGNIZE**（基础头齐全、Content-Length 一致），只是 vendor 头缺失。MRCP 协议层无法判断「应该有 vendor 头但没有」，因此按正常请求受理，返回 200 IN-PROGRESS——业务侧表现为识别能跑通但拿不到业务上下文。

---

## 1. 修复方案：扩大 UniMRCP 客户端 TX 缓冲

> 所谓「1024 B 上限」并非 MRCP server 的硬性限制，而是 UniMRCP 客户端**连接级发送缓冲（connection tx buffer）的默认值**。当 RECOGNIZE 报文（基础头 + vendor-specific 头）超过该默认值时，`MRCPv2ConnectionAgent` 会在序列化阶段静默丢弃 vendor 头。直接调大客户端缓冲即可立即止血。

**改动位置**：[unimrcp.conf.xml (line 2)](/Users/zhoumeng62/workspace/voip/fs/freeswitch/conf/vanilla/autoload_configs/unimrcp.conf.xml:2) 的 `<settings>` 块。

**新增一行**：

```xml
<param name="connection-tx-buffer-size" value="4096"/>
```

**建议最终像这样**：

```xml
<configuration name="unimrcp.conf" description="UniMRCP Client">
  <settings>
    <param name="default-tts-profile" value="voxeo-prophecy8.0-mrcp1"/>
    <param name="default-asr-profile" value="voxeo-prophecy8.0-mrcp1"/>
    <param name="log-level" value="DEBUG"/>
    <param name="enable-profile-events" value="false"/>

    <param name="max-connection-count" value="100"/>
    <param name="offer-new-connection" value="1"/>
    <param name="request-timeout" value="3000"/>
    <param name="connection-tx-buffer-size" value="4096"/>
  </settings>
</configuration>
```

### 生效方式

```bash
fs_cli -x "reload mod_unimrcp"
```

> reload 会重建 MRCP 客户端 profile 及其连接池；在途的 MRCP 会话可能短暂受影响，建议在低峰期执行。若 reload 不生效（部分版本的 mod_unimrcp 对运行态配置项支持不完整），可改为 `fs_cli -x "unload mod_unimrcp"` 后 `fs_cli -x "load mod_unimrcp"`，或直接重启 FreeSWITCH。

> ⚠️ 该方案只解除客户端发送侧的尺寸瓶颈；server 侧若同样存在 1024 B 解析限制，仍需推动 MRCP server 端扩容。建议两条腿走路：客户端先扩到 4096 止血，server 侧同步评估。

---

## 2. 验证修复

按以下顺序逐项确认：

**① 检查 FreeSWITCH 主日志**

```bash
tail -n 200 /usr/local/freeswitch/log/freeswitch.log | grep -iE "unimrcp|mrcp"
```

期望看到的关键行（时间戳相邻）：

```
... mod_unimrcp.c: ... Destroying MRCP Client
... mod_unimrcp.c: ... Loading MRCP Client
... mod_unimrcp.c: ... Created Profile [...]
... mrcp_client_session.c: ... Register Profile [...]
```

若只看到 `Destroying` 没有 `Loading` / `Created Profile`，说明 reload 中途失败。

**② 确认 XML 配置被重新读取**

```bash
fs_cli -x "xml_locate configuration name unimrcp.conf" | grep -i connection-tx-buffer
```

- 期望输出：`<param name="connection-tx-buffer-size" value="4096"/>`
- 若无输出，说明 freeswitch 仍在用内存中的旧 XML cache，可执行 `fs_cli -x "reloadxml"` 后再次 `reload mod_unimrcp`

**③ 确认 profile 已重新创建**

```bash
fs_cli -x "mrcpprofile list"      # 或 fs_cli -x "mod_unimrcp profile"
```

列出当前注册的 MRCP profile（如 `voxeo-prophecy8.0-mrcp1`），存在即表示 profile 重建完成。

**④ 端到端报文级验证（最可信）**

发一通新的 ASR 通话，实时观察日志：

```bash
tail -f /usr/local/freeswitch/log/freeswitch.log | grep -E "Send MRCPv2 Data|Receive MRCPv2 Data"
```

- **修复前**（本次故障）：`Send MRCPv2 Data ... [388 bytes]`（仅基础头，无 vendor 头）
- **修复后**（期望）：`Send MRCPv2 Data ... [>1024 bytes]`（基础头 + 全部 `com.jd.*` vendor 头），且紧接着 `mod_unimrcp.c:2778 adding result headers` → `RECOGNITION COMPLETE`
- 若仍为 388 bytes，说明 buffer 扩容未实际生效，回到 ②③ 复查

---

## 3. RFC 与参考文档

### 3.1 MRCPv2 协议规范（核心）

- **RFC 6787** — *Media Resource Control Protocol Version 2 (MRCPv2)*
  - §5.4 — RECOGNIZE 方法定义（请求/响应语义、状态机）
  - §6 — 头字段定义；其中 Vendor-Specific-Parameters 头（`com.jd.*` 这类扩展头即依据此机制注册）
  - §16 — Status-Code 定义（200 IN-PROGRESS / 200 COMPLETE 等）
  - URL: https://www.rfc-editor.org/rfc/rfc6787

- **RFC 4463** — *A Media Resource Control Protocol (MRCP)*（MRCPv1，已被 RFC 6787 取代，仅在对接旧 server 时参考）

### 3.2 MRCP 控制通道建立（SIP 层）

- **RFC 6665** — *SIP Specific Event Packages*（MRCP 通过 SIP SUBSCRIBE/NOTIFY 建立 control channel 时参考）
- **RFC 4575** — *A Session Initiation Protocol (SIP) Event Package*（部分 MRCP server 用于资源事件通知）

### 3.3 语音识别语法（DEFINE-GRAMMAR 携带的 body）

- **W3C SRGS 1.0** — *Speech Recognition Grammar Specification*
  - URL: https://www.w3.org/TR/speech-grammar/

### 3.4 实现层文档

- **UniMRCP 官方文档** — `connection-tx-buffer-size` 参数说明、客户端连接管理
  - URL: https://www.unimrcp.org/documentation
- **FreeSWITCH mod_unimrcp** — 模块配置、vendor 头处理逻辑
  - URL: https://freeswitch.org/confluence/display/FREESWITCH/mod_unimrcp

---

## 4. 附录

### 4.1 关键日志锚点（ASR-222953）

| 内容 | 源文件:行 | 说明 |
|---|---|---|
| DEFINE-GRAMMAR COMPLETE，状态机切到 READY | `mod_unimrcp.c:3725` / `mod_unimrcp.c:1583` | grammar 加载完成，准备进入 RECOGNIZE |
| 启用 grammar 并进入 recog_channel_start | `mod_unimrcp.c:2530` / `mod_unimrcp.c:3368` / `mod_unimrcp.c:2230` | grammar ID `52c0767d-1cf3-4726-abeb-e04fe0135d63` |
| vendor-specific 头逐条装入 pair array | `mod_unimrcp.c:2905` × 8 + `mod_unimrcp.c:2909` × 1 | 含 `com.jd.tenantId / calltype / tel / callee / e2eExt / usertouser / caller / transferv2 / sid` |
| 标准 MRCP 头写入 | `mod_unimrcp.c:2893` × 6 | `recognition-timeout / sensitivity-level / confidence-threshold / start-input-timers / no-input-timeout / speech-incomplete-timeout / speech-complete-timeout` |
| 下发 RECOGNIZE 请求 | `mod_unimrcp.c:2365` → `mrcp_client_session.c:393` → `mrcp_client_session.c:633` | App → Client session → 发往 ConnectionAgent |
| **实际发送的 MRCPv2 报文（388 B，无 vendor 头）** | `mrcp_client_connection.c:541` | 报文原文见顶部日志块 |
| server 返回 200 IN-PROGRESS（84 B） | `mrcp_client_connection.c:646` | server 正确接收了 388 B 的基础报文，但拿不到 vendor 头 |

### 4.2 相关文档

- [RECOGNIZE组装MRCPv2失败-vendor头超长](voip/fs/故障排查/RECOGNIZE组装MRCPv2失败-vendor头超长/)：同一根因的另一表象——报文超长时 `mrcp_client_connection.c:556` 直接返回 `Failed to Generate MRCPv2 Data`，请求被取消并上报 `status = 407`。本案例与该案例共享同一修复方案（`connection-tx-buffer-size=4096`），区别仅在版本/构建参数导致的失败路径不同（静默丢弃 vs 显式组装失败）。
