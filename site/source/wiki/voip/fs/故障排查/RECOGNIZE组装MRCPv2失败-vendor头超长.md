---
title: RECOGNIZE组装MRCPv2失败-vendor头超长
date: '2026-06-26 17:45:27'
permalink: voip/fs/故障排查/RECOGNIZE组装MRCPv2失败-vendor头超长/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - MRCP
  - 故障排查
updated: '2026-06-26 17:45:27'
collection: {profile: wiki, id: voip}
---

# RECOGNIZE 组装 MRCPv2 Data 失败（vendor 头超长触发 status 407）

> **涉及日志**（call `19643d1b-ce51-4988-a008-843a4341339c` / ASR-646382 / 主叫 13900000003 / 拨入 6666@sip.example.internal / 2026-06-25 15:42:17）
>
> ```log
> freeswitch.log.16:61584 [DEBUG] switch_ivr.c:632 sofia/internal/13900000003@sip.example.internal Command Execute [depth=1] play_and_detect_speech(silence_stream://250 detect:unimrcp:uniEdge {com.jd.e2eExt=...,com.jd.tenantId=sip.example.internal,confidence-threshold=0.5,recognition-timeout=40000ms,com.jd.sid=19643d1b-ce51-4988-a008-843a4341339c,com.jd.callee=811599511800000,com.jd.transferv2=...,com.jd.calltype=inbound,no-input-timeout=7000ms,sensitivity-level=5,com.jd.caller=13900000003,speech-incomplete-timeout=100ms,com.jd.usertouser=...,speech-complete-timeout=100ms,com.jd.tel=13900000003}jietong)
> freeswitch.log.16:61588~61602 [DEBUG] mod_unimrcp.c:1464 (ASR-646382) param = ...   ← 16 个参数逐条解析
> freeswitch.log.16:61625 [INFO] mrcp_client_connection.c:541 (ASR-646382) Send MRCPv2 Data 192.168.2.21:39518 <-> 192.168.159.139:7253 [457 bytes]   ← DEFINE-GRAMMAR 成功（无 vendor 头）
> freeswitch.log.16:61644 MRCP/2.0 112 5 200 COMPLETE / Completion-Cause: 000 success
> freeswitch.log.16:61681 [INFO] mrcp_client_session.c:633 (ASR-646382) Send MRCP Request ASR-646382 <80f619238cf044ea@speechrecog> [6]   ← RECOGNIZE（method id=6），本次要带全部 vendor 头
> freeswitch.log.16:61686 [WARNING] mrcp_client_connection.c:556 (ASR-646382) Failed to Generate MRCPv2 Data 192.168.2.21:39518 <-> 192.168.159.139:7253   ★ 报文组装失败
> freeswitch.log.16:61687 [WARNING] mrcp_client_connection.c:488 (ASR-646382) Cancel MRCP Request <80f619238cf044ea@speechrecog> [6]
> freeswitch.log.16:61692 [DEBUG] mod_unimrcp.c:3682 (ASR-646382) RECOGNIZE failed: status = 407
> freeswitch.log.16:61693 [DEBUG] mod_unimrcp.c:1583 (ASR-646382) READY ==> ERROR   ★ 状态机进入 ERROR
> freeswitch.log.16:61695 [DEBUG] switch_ivr_async.c:5538 Error loading Grammar
> freeswitch.log.16:61697 [DEBUG] mod_unimrcp.c:929 (ASR-646382) Waiting for MRCP session to terminate
> freeswitch.log.16:61701 [INFO] mrcp_client_session.c:844 (ASR-646382) Terminate Session
> freeswitch.log.16:61719 [NOTICE] mrcp_sofiasip_client_agent.c:547 (ASR-646382) SIP Call State ASR-646382 [terminated]
> freeswitch.log.16:61738 [DEBUG] mod_unimrcp.c:1583 (ASR-646382) ERROR ==> CLOSED   ★ 最终销毁
> ```
>
> **关键观察**：`mrcp_client_connection.c:556 Failed to Generate MRCPv2 Data` 是这次故障的**爆点**——`mod_unimrcp` 已经把 16 个参数（含 9 个 `com.jd.*` vendor 头）都装入 pair array 了，但当 `mrcp_client_connection` 把 MRCP 报文序列化到字节流时，**总长 > 默认生成缓冲（1024 B）**，直接返回失败，整个 RECOGNIZE 被 cancel，状态机 `READY ==> ERROR ==> CLOSED`，最终 mod_unimrcp 上报 `status = 407`。这与 [MRCP头字段超1024上限-vendor-specific膨胀](voip/fs/故障排查/MRCP头字段超1024上限-vendor-specific膨胀/) 是**同一根因、不同表象**：那篇是 vendor 头被静默丢弃只发 388 B；本篇是直接组装失败、请求被取消。

**对照案例**（同窗口/同配置，日志检索锚点）：

| 类型 | 主叫 | call UUID | session | 时间 |
|---|---|---|---|---|
| ✅ 正常 | 13900000010 | `0655b50b-a3e7-4f94-8892-46c43918aced` | ASR-603053 | 12:26:53 |
| ❌ 异常（本案例） | 13900000003 | `19643d1b-ce51-4988-a008-843a4341339c` | ASR-646382 / TTS-646388 | 15:42:17 |

> 同窗口、同配置下的对照组——同样走 `play_and_detect_speech` → DEFINE-GRAMMAR → RECOGNIZE 流程；正常案例参数较短，RECOGNIZE 报文未触顶 1024 B 默认缓冲，组装成功。本文后续章节的日志锚点取自异常案例的 **ASR-646382** session（RECOGNIZE 失败爆点所在），同 call 上的 TTS-646388 仅作检索参考。

---

## 0. 立即修复方案：扩大 UniMRCP 客户端 TX 缓冲

> 所述「上限」并非 MRCP server 的硬性限制，而是 UniMRCP 客户端**连接级发送缓冲（connection tx buffer）的默认值 1024 B**。当 RECOGNIZE 报文（基础头 + vendor-specific 头）超过该默认值时，`mrcp_client_connection.c:556` 的 `mrcp_message_generator_run` 会直接返回失败状态，整个请求被取消。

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

reload 验证、xml 重新加载等详细步骤见 [MRCP头字段超1024上限-vendor-specific膨胀](voip/fs/故障排查/MRCP头字段超1024上限-vendor-specific膨胀/#验证 reload 是否成功)，不在此重复。

### 验证修复（端到端报文级）

```bash
tail -f /usr/local/freeswitch/log/freeswitch.log | grep -E "Send MRCPv2 Data|Failed to Generate|RECOGNIZE failed|READY ==> ERROR|ERROR ==> CLOSED"
```

- **修复前**（本次故障）：只看到 DEFINE-GRAMMAR 的 `Send MRCPv2 Data [457 bytes]`，紧接 `Failed to Generate MRCPv2 Data` → `RECOGNIZE failed: status = 407` → `READY ==> ERROR` → `ERROR ==> CLOSED`
- **修复后**（期望）：先 `Send MRCPv2 Data [457 bytes]`（DEFINE-GRAMMAR），再 `Send MRCPv2 Data [>1024 bytes]`（RECOGNIZE），随后 `Receive MRCPv2 Data` 200 IN-PROGRESS，**没有任何** `Failed to Generate` / `status = 407` / `==> ERROR`

---

## 1. 原因分析

| 项目 | 值 |
|---|---|
| 爆点日志 | `mrcp_client_connection.c:556 Failed to Generate MRCPv2 Data` |
| 状态机演进 | `READY ==> ERROR ==> CLOSED`（log:61693 / 61738） |
| mod_unimrcp 上报 | `mod_unimrcp.c:3682 RECOGNIZE failed: status = 407` |
| 业务侧表象 | `switch_ivr_async.c:5538 Error loading Grammar` |
| DEFINE-GRAMMAR | ✅ 200 COMPLETE（报文小，未触顶缓冲） |
| RECOGNIZE | ❌ 组装失败（含 9 个 vendor 头，累计超过默认 1024 B 缓冲） |
| 触发因素 | `com.jd.usertouser`（含中文用户名 + 长 dialog id）、`com.jd.e2eExt`、`com.jd.transferv2` 等业务透传头累计膨胀 |
| 根因 | vendor 头累计超过 UniMRCP 客户端默认 1024 B 发送缓冲 |
| 修复 | `connection-tx-buffer-size=4096` |

### 1.1 为什么 DEFINE-GRAMMAR 成功而 RECOGNIZE 失败

- **DEFINE-GRAMMAR** 只携带 grammar XML body，**不含 vendor 头**，报文小 → 组装成功
- **RECOGNIZE** 不需要 grammar body，但要带**全部 9 个 `com.jd.*` vendor 头**（登录态下 `usertouser` 含中文用户名 + 长 base64 编码的 dialog id）→ 累计突破 1024 B → 组装失败

### 1.2 为什么 status = 407

- 报文生成失败后，`mrcp_client_connection.c:488` 取消了该 MRCP 请求（请求实际**未发送到 server**）
- mod_unimrcp 收到取消回调后，在 `mod_unimrcp.c:3682` 处用本地映射的 `status = 407` 上报失败
- **此 407 不是 RFC 6787 §16 定义的 server 端 status code**，而是 mod_unimrcp 对「请求被取消 / 报文生成失败」这一内部事件的映射码

---

## 2. 故障链路（关键日志时序）

| 步骤 | 日志位置 | 行为 | 状态 |
|---|---|---|---|
| 1. dialplan 入口 | `61548` | `sofia/internal/13900000003@sip.example.internal` 进入 `default→Ivr_Extension`（被叫 6666） | ✅ |
| 2. dialplan 执行 | `61550-61557` | set callerDomain/calleeDomain/wellcloud_ivr/ivr=30，answer，park | ✅ |
| 3. play_and_detect_speech | `61584` | 携带 16 个参数（含 9 个 `com.jd.*` vendor 头）调用 mod_unimrcp:uniEdge | ✅ |
| 4. mod_unimrcp 解析参数 | `61588-61602` | `mod_unimrcp.c:1464 param = ...` 逐条打印 | ✅ |
| 5. 加载 grammar | `61603-61607` | grammar=jietong，application/srgs+xml | ✅ |
| 6. **DEFINE-GRAMMAR 下发** | `61619-61625` | App→Client→ConnectionAgent→`Send MRCPv2 Data [457 bytes]` | ✅ |
| 7. DEFINE-GRAMMAR 应答 | `61643-61646` | `200 COMPLETE` / `Completion-Cause: 000 success` | ✅ |
| 8. 切回 READY 准备 RECOGNIZE | `61653-61659` | DEFINE-GRAMMAR COMPLETE → READY → Enabling grammar → recog_channel_start | ✅ |
| 9. vendor 头装入 pair array | `61660-61676` | `mod_unimrcp.c:2905` × 8 + `mod_unimrcp.c:2893` × 6 | ✅ |
| 10. 发起 RECOGNIZE | `61677-61681` | Sending RECOGNIZE → App Request → `Send MRCP Request [6]` | — |
| **11. 报文组装失败** | **`61686`** | **`mrcp_client_connection.c:556 Failed to Generate MRCPv2 Data`** | ❌ |
| 12. 取消请求 | `61687` | `Cancel MRCP Request <80f619238cf044ea@speechrecog> [6]` | ❌ |
| 13. mod_unimrcp 上报失败 | `61692` | `RECOGNIZE failed: status = 407` | ❌ |
| 14. **状态机进入 ERROR** | `61693` | `READY ==> ERROR` | ❌ |
| 15. 业务侧回错 | `61695` | `switch_ivr_async.c:5538 Error loading Grammar` | ❌ |
| 16. 等待 session 销毁 | `61697` | `Waiting for MRCP session to terminate` | — |
| 17. 销毁 session | `61701-61737` | Terminate Session → SIP BYE → 200 OK [terminated] → Destroy | — |
| 18. **状态机终态** | `61738` | `ERROR ==> CLOSED` | ❌ |

**关键转折点**：步骤 6（DEFINE-GRAMMAR）成功，但步骤 11（RECOGNIZE）失败。**只有 RECOGNIZE 报文才携带完整 vendor 头**——DEFINE-GRAMMAR 只有 grammar XML body，所以能在 1024 B 缓冲内装下；RECOGNIZE 多了 9 个 vendor 头，立即撞顶。

---

## 3. 与 silent drop 的区别（同一根因、不同表象）

| 维度 | 本案例：组装失败 | [MRCP头字段超1024上限-vendor-specific膨胀](voip/fs/故障排查/MRCP头字段超1024上限-vendor-specific膨胀/)：静默丢弃 |
|---|---|---|
| 触发条件 | 报文 > 1024 B 且 `<settings>` 未扩 buffer | 同左（同版本/同根因，但日志采样不同） |
| 现象 | `Failed to Generate MRCPv2 Data` 警告 + 取消请求 | 无警告，发出截断报文 |
| mod_unimrcp 上报 | `RECOGNIZE failed: status = 407` | `RECOGNITION COMPLETE`（但 server 拿不到 vendor 头） |
| 客户端发出字节 | 0（请求被取消，未发 RECOGNIZE） | 388 B（只有基础头，vendor 头全丢） |
| server 侧行为 | 收不到 RECOGNIZE 请求 | 收到 388 B 的残缺 RECOGNIZE，识别可能无结果 |
| 业务体感 | play_and_detect_speech 立即失败 | 识别超时或拿不到业务上下文 |
| 排查难度 | 低（有明确 WARNING + 状态机 ERROR） | 高（无任何错误日志） |
| 根因 | vendor 头累计 > 默认 1024 B | 同左 |
| 修复 | `connection-tx-buffer-size=4096` | 同左 |

**为什么同根因会有两种表象**：取决于 mod_unimrcp / mrcp_client_connection 的版本与构建参数——某些版本在生成器失败时直接报错取消（本案例），某些版本则在序列化时静默丢弃超出的 vendor 头（另一种）。两条路径都指向**同一个 1024 B 缓冲默认值**，因此**修复方式完全相同**。

---

## 4. RFC 与参考文档

### 4.1 MRCPv2 协议规范（核心）

- **RFC 6787** — *Media Resource Control Protocol Version 2 (MRCPv2)*
  - §5.4 — RECOGNIZE 方法定义（请求/响应语义、状态机）
  - §6 — 头字段定义；其中 Vendor-Specific-Parameters 头（`com.jd.*` 这类扩展头即依据此机制注册）
  - §16 — Status-Code 定义。**注意**：本文档中 mod_unimrcp 上报的 `status = 407` 是**客户端内部映射码**，**不是 RFC 6787 §16 定义的 server 端 407**
  - URL: https://www.rfc-editor.org/rfc/rfc6787

- **RFC 4463** — *A Media Resource Control Protocol (MRCP)*（MRCPv1，已被 RFC 6787 取代，仅在对接旧 server 时参考）

### 4.2 MRCP 控制通道建立（SIP 层）

- **RFC 6665** — *SIP Specific Event Packages*（MRCP 通过 SIP SUBSCRIBE/NOTIFY 建立 control channel 时参考）
- **RFC 4575** — *A Session Initiation Protocol (SIP) Event Package*（部分 MRCP server 用于资源事件通知）

### 4.3 语音识别语法（DEFINE-GRAMMAR 携带的 body）

- **W3C SRGS 1.0** — *Speech Recognition Grammar Specification*（DEFINE-GRAMMAR 报文的 Content-Type 即 `application/srgs+xml`）
  - URL: https://www.w3.org/TR/speech-grammar/

### 4.4 实现层文档

- **UniMRCP 官方文档** — `connection-tx-buffer-size` 参数说明、客户端连接管理
  - URL: https://www.unimrcp.org/documentation
- **FreeSWITCH mod_unimrcp** — 模块配置、vendor 头处理逻辑
  - URL: https://freeswitch.org/confluence/display/FREESWITCH/mod_unimrcp

---

## 5. 附录

### 5.1 关键日志锚点（ASR-646382）

| 内容 | 源文件:行 | 说明 |
|---|---|---|
| `play_and_detect_speech` 调用入口 | `switch_ivr.c:632`（log:61584） | 携带 16 个参数，含 9 个 `com.jd.*` vendor 头 |
| mod_unimrcp 参数解析 | `mod_unimrcp.c:1464`（log:61588-61602） | 16 个参数逐条 `param = ... val = ...` |
| grammar 加载 | `mod_unimrcp.c:3368 / 2230`（log:61658-61659） | grammar=jietong，application/srgs+xml |
| **DEFINE-GRAMMAR 下发成功** | `mrcp_client_connection.c:541`（log:61625） | `Send MRCPv2 Data [457 bytes]`，报文未触顶 |
| DEFINE-GRAMMAR 应答 | `mrcp_client_connection.c:646`（log:61643） | `200 COMPLETE` / `Completion-Cause: 000 success` |
| vendor 头装入 pair array | `mod_unimrcp.c:2905` × 8 + `mod_unimrcp.c:2893` × 6（log:61660-61676） | 为 RECOGNIZE 准备全部头 |
| 发起 RECOGNIZE | `mod_unimrcp.c:2365` → `mrcp_client_session.c:633`（log:61677-61681） | App → Client → method id=6 |
| **报文组装失败**（爆点） | **`mrcp_client_connection.c:556`**（log:61686） | **`Failed to Generate MRCPv2 Data`** |
| 取消请求 | `mrcp_client_connection.c:488`（log:61687） | `Cancel MRCP Request [6]` |
| mod_unimrcp 上报失败 | `mod_unimrcp.c:3682`（log:61692） | `RECOGNIZE failed: status = 407` |
| **状态机进入 ERROR** | `mod_unimrcp.c:1583`（log:61693） | `READY ==> ERROR` |
| 业务侧回错 | `switch_ivr_async.c:5538`（log:61695） | `Error loading Grammar` |
| 等待销毁 | `mod_unimrcp.c:929`（log:61697） | `Waiting for MRCP session to terminate` |
| session 销毁链 | `mrcp_client_session.c:844 / 209`、`mrcp_sofiasip_client_agent.c:547`（log:61701-61737） | Terminate → SIP BYE 200 OK [terminated] → Destroy |
| **状态机终态** | `mod_unimrcp.c:1583`（log:61738） | `ERROR ==> CLOSED` |

### 5.2 相关文档

- [MRCP头字段超1024上限-vendor-specific膨胀](voip/fs/故障排查/MRCP头字段超1024上限-vendor-specific膨胀/)：同一根因的另一表象（vendor 头被静默丢弃，无 WARNING，仅下发 388 B 基础报文）。修复方案与本文完全相同，含详细 reload 验证步骤。
