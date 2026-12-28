---
title: WebRTC通话15分钟后单通-RTPEngine转码SRTP序列号回绕ROC异常排查
date: '2026-12-15 16:11:00'
permalink: voip/rtpengine/故障排查/WebRTC通话15分钟后单通-RTPEngine转码SRTP序列号回绕ROC异常排查/
categories:
  - VoIP
  - RTPEngine
tags:
  - RTPEngine
  - WebRTC
  - SRTP
  - 故障排查
updated: '2026-12-15 16:11:00'
collection: {profile: wiki, id: voip}
---

# WebRTC 通话 15 分钟后单通 — RTPEngine 转码触发 SRTP 序列号回绕 ROC 异常排查

> **排查方向**：**`edge-trunk_1` 日志/抓包排除中继侧问题与 15 分钟 `UPDATE` 干扰（`FS_2` 在 `20:03:40.688` 停发 RTP）→ 追踪 `core_2` 与 `edge-webrtc_1` 抓包发现坐席持续发送 SRTP 但 `edge-webrtc_1` 在 `seq=65535→0→1→2` 后于 `seq=3`（`20:03:40.707`）永久中断转发 → `edge-webrtc_1` RTPEngine 日志实锤 `Discarded SRTP packet: decryption failed`（`5984 e`）→ 结合 NG `delete` 统计（上行 `ROC=3`、下行 `ROC=3954`）与 `rtpcommand-go` 旁路订阅日志，锁定 RTPEngine `mr12.4.1` `lib/codeclib.c` 转码排序器 `ext_seq/ROC` 累加 Bug（上游 commit `84b2d2c30e` 已修复）**
>
> **涉及环境与日志**（以下 IP、号码、标识均已脱敏）
>
> | 项目 | 值 |
> | --- | --- |
> | 故障时间 | 2026-12-13 19:47:14 ～ 20:05:39（坐席 `19:48:48` 接听，`20:03:40.687` 起单通） |
> | 故障现象 | 通话约 15 分钟后，客户侧完全听不到坐席声音，坐席侧全程能听到客户声音 |
> | 业务 CallID | `21459f3e-ae87-4b84-8d4b-ad699c680eea`（主叫 `13900000001` → 被叫 `950000` → 分机 `8001` / 坐席 `AGENT001`） |
> | SIP Call-ID | 中继侧：`isbc4nhgdz774ri473qxgmkimxhizhhkmxn4@UAC`；坐席侧：`ffedc636-718d-1240-d4bf-fa163eb5af18` |
> | 故障节点 | `k8s-phoneedge-1`（`edge-webrtc_1`，`10.0.1.12`，OpenSIPS + RTPEngine 同机） |
> | RTPEngine 版本 | `mr12.4.1` 系列（缺陷存在于 `mr12.4.1.x` 全分支，上游 `mr12.5.1+` 修复） |
> | 旁路推流服务 | `rtpcommand-go`（`10.0.1.29`，现网配置环境变量 `Codec=PCMU`，推流目标 `10.0.1.81:55475 / 57017`） |
> | 证据来源 | `edge-trunk_1` / `edge-webrtc_1` / `core_2` 抓包（pcap）+ OpenSIPS/RTPEngine 日志 + `rtpcommand-go` 日志 + 双声道录音 `.wav` |
>
> **① `edge-webrtc_1` RTPEngine 核心报错日志**
> ```log
> # 19:48:48 坐席接听后，rtpcommand-go (10.0.1.29) 下发两条旁路订阅（要求 PCMA -> PCMU 转码）
> Dec 13 19:48:48.969427 k8s-phoneedge-1 rtpengine[1]: INFO: [ffedc636-...]: [control] Received command 'subscribe request' from 10.0.1.29:5673
> Dec 13 19:48:48.973004 k8s-phoneedge-1 rtpengine[1]: INFO: [ffedc636-...]: [control] Received command 'subscribe request' from 10.0.1.29:36011
>
> # 19:48:49 坐席 WebRTC 完成 DTLS-SRTP 加密协商（AEAD_AES_256_GCM）
> Dec 13 19:48:49.302750 k8s-phoneedge-1 rtpengine[1]: INFO: [ffedc636-.../076r7imb10/1 port 23084]: [crypto] DTLS-SRTP successfully negotiated using AEAD_AES_256_GCM
>
> # ★ 20:03:40.707360（坐席接听 14 分 51 秒后，恰好 seq=3 到达）：坐席端口开始持续报 SRTP 解密失败丢包
> Dec 13 20:03:40.707360 k8s-phoneedge-1 rtpengine[1]: WARNING: [ffedc636-.../076r7imb10/1 port 23084]: [core] Discarded SRTP packet: decryption failed
> Dec 13 20:03:55.007305 k8s-phoneedge-1 rtpengine[1]: WARNING: [ffedc636-.../076r7imb10/1 port 23084]: [core] Discarded SRTP packet: decryption failed
> ...（受 LOG_FLAG_LIMIT 15 秒限频，每 15 秒打印一次，实际每秒丢弃 50 个语音包，直至 20:05:39 挂断）...
> Dec 13 20:05:25.008162 k8s-phoneedge-1 rtpengine[1]: WARNING: [ffedc636-.../076r7imb10/1 port 23084]: [core] Discarded SRTP packet: decryption failed
>
> # 20:05:49 挂断汇总统计：坐席口 23084 累计 5984 个错误丢包，发往 FS 和旁路均卡死在 44566 包
> Dec 13 20:05:49.850303 ... Port 10.0.1.12:31746 <> 10.0.1.35:17062, SSRC 9325e0d8, in 50537 p, 8692364 b, 0 e, 10 ts, out 44566 p, 7665352 b, 0 e
> Dec 13 20:05:49.850341 ... Port 10.0.1.12:23084 <> 10.0.2.69:65450, SSRC 59a0349,  in 44970 p, 7683200 b, 5984 e, 14 ts, out 51497 p, 9627268 b, 0 e
> Dec 13 20:05:49.850396 ... Port 10.0.1.12:34658 <> 10.0.1.81:55475, SSRC 0,        in 0 p, 0 b, 0 e, 1021 ts, out 44566 p, 7665352 b, 0 e
> ```
>
> **② `rtpcommand-go` 侧日志**
> ```log
> 13/19:48:48.968 INFO [service.monitorCall] 复制媒体流 {"callid": "21459f3e-ae87-4b84-8d4b-ad699c680eea", "proxy-address": "10.0.1.12", "a-rtp": "udp:10.0.1.81:55475", "c-rtp": "udp:10.0.1.81:57017"}
> 13/19:48:48.977 INFO [service.monitorCall] 发送rtpproxy指令成功
> 13/20:05:40.217 INFO [service.monitorCall] 停止复制媒体流
> ```
>
> **关键观察**
> 1. **排除中继侧与 15 分钟 `UPDATE`**：`edge-trunk_1` 在 `20:02:14.686`（整 15 分钟）收到的 `UPDATE` 报文 `Content-Length: 0`，仅为 RFC 4028 Session Timer 刷新，无 SDP 变更；`edge-trunk_1` 对 `FS_2` 发来的 `49,140` 个包 100% 透传零丢包，真正断流点在 `edge-webrtc_1`（`20:03:40.687` 之后不再输出坐席 RTP）。
> 2. **三条件同时满足 100% 必现**：① RTPEngine `mr12.4.1` + ② `rtpcommand-go` 开启异编码转码旁路（主路 `PCMA/8000`、旁路要求 `PCMU/8000`）+ ③ 坐席 WebRTC 上行 SRTP 发生 16 位序列号回绕（`65535 → 0`）。
> 3. **为什么是“15 分钟左右”而非固定 15 分钟**：20ms 一包（50 包/秒），16 位 `seq` 一满圈为 `65536 / 50 = 1310.72s`（约 21.8 分钟）。浏览器随机选择初始 `seq`（本例为 `20973`），剩下 `44,563` 包约 **14 分 51 秒**撞上 `65535 → 0` 回绕。
> 4. **为什么仅单通（坐席仍能听见客户）**：下行 `FS_2 → edge-webrtc_1` 为明文 RTP（不依赖 ROC 解密），虽然同样触发了 `ROC` 暴涨（`ROC=3954`）但不影响收包；`edge-webrtc_1 → 坐席` 加密使用独立的 `egress SSRC`（`ROC=1` 正常）。

---

## 一、呼叫链路与媒体编码拓扑

```text
信令/媒体全链路：
sbc_2 (10.0.1.16)
  ↕ RTP (PCMA/8000)
edge_trunk_1 (10.0.1.11)  ──▶ core_1 (10.0.1.4)
  ↕ RTP (PCMA/8000)
FS_2 (10.0.1.35)          ──▶ core_2 (10.0.1.84)
  ↕ RTP (PCMA/8000)
edge_webrtc_1 (10.0.1.12, RTPEngine mr12.4.1)
  ├── 主路：SRTP (AEAD_AES_256_GCM, PCMA/8000, PT=8) ◀──▶ 坐席浏览器 (10.0.2.69:65450)
  └── 旁路：RTP  (明文,             PCMU/8000, PT=0) ───▶ 推流接收端 (10.0.1.81:55475 / 57017)
                                                           ▲
                                             由 rtpcommand-go (10.0.1.29)
                                           通过 subscribe request (transcode: PCMU) 发起
```

- **坐席主路信令（SIP/SDP）**：`FS_2` ↔ `edge-webrtc_1` ↔ 坐席浏览器，双方协商均为 **`PCMA/8000`（PT=8）**。
- **`rtpcommand-go` 旁路订阅（NG 协议）**：现网 `rtpcommand-go` 配置了环境变量 `Codec=PCMU`，在 `19:48:48.969 ~ .976` 对客户流（`yXt4401v7tFjB`）和坐席流（`076r7imb10`）均下发了 `subscribe request (transcode: ["PCMU"])` 与 `subscribe answer (allow transcoding, m=audio ... RTP/AVP 0 / PCMU/8000)`，强制让坐席上行流进入 RTPEngine 转码排序链路。

---

## 二、全链路抓包与录音证据链

### 2.1 各节点 RTP/SRTP 统计对比

| 节点 / 方向 | 媒体五元组 | 实际包数与时间范围 | 状态 |
| :--- | :--- | :--- | :--- |
| 客户 → `edge-trunk_1` | `10.0.1.16:27032 → 10.0.1.11:28040` | 55,234 包 (`19:47:14.971 ~ 20:05:39.905`) | 正常 |
| `edge-trunk_1` → `FS_2` | `10.0.1.11:35976 → 10.0.1.35:22290` | 55,234 包 (`19:47:14.971 ~ 20:05:39.905`) | 正常 |
| `FS_2` → `edge-trunk_1` | `10.0.1.35:22290 → 10.0.1.11:35976` | 49,140 包 (`19:47:14.903 ~ 20:03:40.688`) | **`20:03:40.688` 断流**（RTCP 从 SR 切为 RR） |
| `edge-trunk_1` → 客户 | `10.0.1.11:28040 → 10.0.1.16:27032` | 49,140 包 (`19:47:14.903 ~ 20:03:40.688`) | 100% 透传，零丢包 |
| **坐席 → `edge-webrtc_1`** | `10.0.2.69:65450 → 10.0.1.12:23084` (SRTP) | **50,531 包** (`19:48:49.374 ~ 20:05:39.989`) | **持续发送，无丢包、无乱序** |
| **`edge-webrtc_1` → `FS_2`** | `10.0.1.12:31746 → 10.0.1.35:17062` (RTP) | **44,566 包** (`19:48:49.374 ~ 20:03:40.687`) | **`20:03:40.687` (`seq=2`) 后完全中断** |
| **`edge-webrtc_1` → 旁路** | `10.0.1.12:34658 → 10.0.1.81:55475` (PCMU) | **44,566 包** (`~ 20:03:40.689`) | **同步在 `seq=2` 后完全中断** |
| `FS_2` → `edge-webrtc_1` → 坐席 | `10.0.1.35:17062 → 10.0.1.12 → 10.0.2.69:65450` | 50,537 / 50,518 包 (`~ 20:05:39.923`) | 全程正常（坐席一直能听见客户） |

- **双声道录音交叉验证**：录音文件（总长 `1010.46s`，从坐席接听开始录）中，坐席声道在第 `14:51`（对应 `20:03:40`）起 RMS 能量跌为精确 `0.0`，客户声道全程有正常语音能量。

### 2.2 故障时刻逐包还原（`edge-webrtc.pcap`）

坐席上行流 `SSRC = 0x059a0349`（`93979465`），初始 `seq = 20973`（`19:48:49.374`），加密套件 `AEAD_AES_256_GCM`（SRTP 长度 188B，解密后明文 RTP 172B）：

```text
20:03:40.606  坐席 → edge-webrtc_1  SRTP seq=65534 (188B)  ──▶  转发 FS_2 (seq=65534, 172B, 正常 A-law 静音 d5d5...) & 旁路 PCMU
20:03:40.626  坐席 → edge-webrtc_1  SRTP seq=65535 (188B)  ──▶  转发 FS_2 (seq=65535, 172B, 正常 A-law 静音 d5d5...) & 旁路 PCMU
20:03:40.646  坐席 → edge-webrtc_1  SRTP seq=0     (188B)  ──▶  转发 FS_2 (seq=0,     172B, 正常 A-law 静音 d555...) & 旁路 PCMU  [★ 回绕]
20:03:40.666  坐席 → edge-webrtc_1  SRTP seq=1     (188B)  ──▶  转发 FS_2 (seq=1,     172B, 正常 A-law 静音 d5d5...) & 旁路 PCMU
20:03:40.687  坐席 → edge-webrtc_1  SRTP seq=2     (188B)  ──▶  转发 FS_2 (seq=2,     172B, 正常 A-law 静音 d5d5...) & 旁路 PCMU
20:03:40.707  坐席 → edge-webrtc_1  SRTP seq=3     (188B)  ──▶  [★ 解密失败丢弃! 对应日志 20:03:40.707360 第一条 WARNING]
20:03:40.727  坐席 → edge-webrtc_1  SRTP seq=4     (188B)  ──▶  [丢弃! 后续 5,965 包直至 seq=5967 全部丢弃]
```

### 2.3 NG `delete` 响应中的 ROC 异常铁证（`20:05:39.937`）

在 `edge-webrtc.pcap` 端口 `7890` 捕获到的 `delete` 响应直接暴露了 RTPEngine 内部损坏的扩展序列号（`last RTP seq`）：

- **坐席上行流（Tag `076r7imb10`，port `23084`，SRTP）**：
  - `stats.packets = 44970`（= 44,566 SRTP + 404 SRTCP），**`stats.errors = 5981`**（挂断后延迟清理期间再丢 3 包至 `5984 e`）。
  - `ingress SSRC 93979465 (0x059a0349)`：**`last RTP seq = 202572`**
    - 计算：`202,572 = 3 × 65536 + 5964` → **`ROC = 3`**（实际仅回绕 1 次，正确 ROC 应为 **`1`**！）
- **FS 下行流（Tag `yXt4401v7tFjB`，port `31746`，明文 RTP，同样开启了 `PCMU` 转码订阅）**：
  - `20:04:20.863` 同样发生 `65535 → 0` 回绕，之后收到 `seq = 0..3953` 共 `3,954` 个包。
  - `ingress SSRC 2468733144 (0x9325e0d8)`：**`last RTP seq = 259133297`**
    - 计算：`259,133,297 = 3954 × 65536 + 3953` → **`ROC = 3954`**，**回绕后每一个包都将 ROC 错误加了 1！**
  - 而发送给坐席的 `egress SSRC 2468733144`：`last RTP seq = 69489 = 1 × 65536 + 3953`（`ROC = 1` 完全正常），因此坐席始终能听到客户声音。

---

## 三、通俗原理与源码级根因定位

### 3.1 大白话理解：为什么回绕后就会解密失败？

- **“页码” + “圈数”决定 SRTP 密钥**：每个 RTP 包头只有 16 位序列号 `seq`（好比“页码”，`0 ~ 65535`），数满 65535 后归 0；SRTP（RFC 3711 / RFC 7714）用隐藏的 32 位 **Rollover Counter（`ROC`，好比“圈数”）** 与 `seq` 拼接成 48 位包索引参与 AES-GCM 密钥流与认证标签计算。
- **双方对“圈数”理解必须一致**：坐席浏览器在 `20:03:40.646` 跨过 `65535 → 0` 后，以 **`ROC = 1`** 加密所有后续包；一旦 RTPEngine 内部把 `ROC` 算错成 `3`，算出的 IV 与认证标签不匹配，就会触发 `Discarded SRTP packet: decryption failed` 并丢包。

### 3.2 RTPEngine `mr12.4.1` 缺陷代码

1. **缺陷点：`lib/codeclib.c:1759` (`__packet_sequencer_next_packet`)**
   ```c
   // mr12.4.1 lib/codeclib.c
   	g_tree_steal(ps->packets, GINT_TO_POINTER(packet->seq));
   	ps->seq = (packet->seq + 1) & 0xffff;

   	if (packet->seq < ps->ext_seq)   // ★ BUG: 16 位 seq (<=65535) 直接与 32 位 ext_seq 比较
   		ps->roc++;                   // 回绕后 ext_seq >= 65536，此后每包恒成立，每包 roc++！
   	ps->ext_seq = ps->roc << 16 | packet->seq;
   ```
2. **污染共享 SRTP 状态：`daemon/codec.c:1974`**
   ```c
   // 转码线程将算错的 seq->ext_seq 回写到共享 SSRC 统计结构
   atomic_set_na(&ssrc_in->stats->ext_seq, seq->ext_seq);
   ```
3. **为什么恰好 `seq=0, 1, 2` 能过，从 `seq=3` 起永久死掉？（`daemon/rtp.c:46, 223`）**
   `rtp_savp2avp()` 对 AEAD 解密失败有 3 次 ROC 容错猜测：`guess=0` 试 `ROC`、`guess=1` 试 `ROC+1`（`+0x10000`）、`guess=2` 试 `ROC-1`（`-0x20000`）、`guess=3` 试 `0`（`& 0xffff`）。

   | 到达包 | 解密前 `ext_seq` 里的 ROC | `rtp_savp2avp()` 尝试顺序 | 解密结果 | `codeclib.c` 写回的 `ps->roc` |
   | :--- | :---: | :--- | :--- | :---: |
   | `seq=65535` | `0` | `0` | 成功 | `0` (`ext_seq = 65535`) |
   | `seq=0` | `0` → 回绕算得 `1` | `1` | 成功 | `0 < 65535` → **`1`** (`65536`) |
   | `seq=1` | `1` | `1` | 成功 | `1 < 65536` → **`2`** (`131073`) |
   | `seq=2` | **`2`** | `2`(败) → `3`(败) → **`1`(胜)** | 靠回退 `ROC-1` 侥幸成功 | `2 < 131073` → **`3`** (`196610`) |
   | **`seq=3`** | **`3`** | `3`(败) → `4`(败) → `2`(败) → `0`(败) | **全部失败！丢弃**（不再进入 `codec.c`） | 永久卡死在 **`ROC = 3`** |

---

## 四、`rtpcommand-go` 关联分析与顺带发现的隐患

### 4.1 与本次故障的关联
- `rtpcommand-go/pkg/msg/msg.go` 默认 `Codec=PCMA`，但现网部署时配置了环境变量 **`Codec=PCMU`**，且 `ARTPSubscribeRequestMsg` / `CRTPSubscribeRequestMsg` 固定下发 `Transcode: [codec]`、`subscribe answer` 固定下发 `allow transcoding`。
- **注意**：`rtpcommand-go` 在通话中途（`19:48:48.977 ~ 20:05:40.217`）没有任何误操作，它只是因为触发了 `PCMA → PCMU` 转码而踩中了 RTPEngine `mr12.4.1` 的 Bug。

### 4.2 代码与日志顺带实锤的 2 个隐藏问题（与本次无声无关，建议后续修复）
1. **`unsubscribe` 的 `to-tag` 不匹配，通话中提前停流会失效**
   - `pkg/msg/msg.go` 中 `ARTPSubscribeRequestMsg` / `CRTPSubscribeRequestMsg` 形参接收了 `totag` 但未赋给 `RtpengineRequest.ToTag`，导致 RTPEngine 随机生成 64 位哈希 `to-tag`（如 `b1240454...` / `8485bbee...`）。
   - 后续调 `StopMonitorCall` 发 `unsubscribe` 时传入的是请求里的 UUID（`a-tag` / `c-tag`），导致无法匹配原订阅。本次 `edge-webrtc_1` 日志末尾直接出现实证：
     ```log
     Dec 13 20:05:49.850384 ... --- Tag 'b124045484c61a7d8e8af35c4e8dad533112606447de25eca63a8d8d0d95d5ae', created 17:01 ago
     Dec 13 20:05:49.850407 ... --- Tag '071200a6-9798-4125-a839-34fb274c7ba4', created 0:09 ago   ← 未匹配原订阅，新建了空 Tag
     Dec 13 20:05:49.850411 ... --- Tag '1a175d4f-524b-4a02-8fca-456b93ccfb6c', created 0:09 ago   ← 未匹配原订阅，新建了空 Tag
     ```
   - **修复建议**：在 `ARTPSubscribeRequestMsg` / `CRTPSubscribeRequestMsg` 补上 `ToTag: totag`（或将 `res.ToTag` 回填给 `req.CTag` / `req.ATag` 返回调用方）。
2. **`Cancel()` 漏检错误 & `RecvLength` 默认值偏小**
   - `pkg/udpClient/udp_client.go:174`：`CreateStopMonitorCallRequestMsg` 返回的 `err` 未检查即发送。
   - `pkg/udpClient/udp_client.go:34`：`RecvLength` 默认 `1024`，而 WebRTC 侧 `subscribe request` 响应含 11 条 `a=crypto` 可达 ~2000B，需确保部署环境变量已调大（如 `4096`/`8192`）。

---

## 五、修复方案与发布流程

### 5.1 根治补丁（上游 Sipwise commit `84b2d2c30e`）

上游 Sipwise RTPEngine 在 commit **`84b2d2c30e89573111bf75b2904a93ffc3468ab5`**（`MT#55283 fix ext_seq math booboo`，已合入 `mr12.5.1+`，未合入 `mr12.4.1`）中修复了该数学错误：

```diff
--- a/lib/codeclib.c
+++ b/lib/codeclib.c
@@ -1756,9 +1756,12 @@ out:
 	g_tree_steal(ps->packets, GINT_TO_POINTER(packet->seq));
 	ps->seq = (packet->seq + 1) & 0xffff;
 
-	if (packet->seq < ps->ext_seq)
+	unsigned int ext_seq = ps->roc << 16 | packet->seq;
+	while (ext_seq < ps->ext_seq) {
 		ps->roc++;
-	ps->ext_seq = ps->roc << 16 | packet->seq;
+		ext_seq += 0x10000;
+	}
+	ps->ext_seq = ext_seq;
 
 	return packet;
 }
```

- **修复原理**：比较前先拼上当前 `ps->roc << 16`，用同量纲的 32 位扩展序列号比较。回绕后 `seq=1` 计算 `ext_seq = (1 << 16) | 1 = 65537`，`65537 < 65536` 为假，不再误增 `ps->roc`；无论经历多少次 `65535 → 0` 回绕均严格同步。

### 5.2 补丁合入与发布顺序

1. **源码仓库合入补丁**：基于 `mr12.4.1` 合入上述 `lib/codeclib.c` 修复补丁（`fix/srtp-ext-seq-roc-rollover`）。
2. **镜像构建与发布顺序**：**必须先将补丁合入 `rtpengine` 的 `mr12.4.1` 分支**，再更新构建镜像版本（如 `mr12.4.1-21`），最后滚动升级 `edge-webrtc`（及 `edge-trunk`）节点。
3. **业务无感**：升级后无需改动坐席 `PCMA` 信令，也无需改动 `rtpcommand-go` 与下游的 `PCMU` 协议。

### 5.3 临时止血方案（仅用于无法立即升级镜像时）
若旁路接收端支持接收 `PCMA`，将 `rtpcommand-go` 环境变量 `Codec` 改为 `PCMA`，避免触发 `PCMA → PCMU` 转码路径即可临时绕过。

---

## 六、升级后回归验证手册

1. **确认新镜像已包含新编译二进制**：
   ```bash
   docker run --rm <registry>/rtpengine:mr12.4.1-21 sh -c 'ls -l /usr/bin/rtpengine && rtpengine -v'
   ```
2. **发起必现回归测试**：
   - 保持坐席 WebRTC（`PCMA`）与 `rtpcommand-go`（`Codec=PCMU` 转码旁路）不变，**持续通话 ≥ 23 分钟**（确保 100% 跨越至少一次 `65535 → 0` 回绕），验证第 23 分钟客户侧能清晰听到坐席声音。
3. **核对 `edge-webrtc` RTPEngine 日志**：
   ```bash
   grep "<坐席侧SIP_Call-ID>" /var/log/rtpengine*.log
   ```
   - 确认存在 `subscribe request / answer`；
   - **全程无 `Discarded SRTP packet: decryption failed`**；
   - `Final packet stats` 中坐席口 `e`（errors）为 `0`，且坐席 `in` 包数 ≈ 发给 FS 与旁路接收端的 `out` 包数。
4. **抓包硬核核对（确认确实跨过回绕且转码不断流）**：
   ```bash
   # 1) 验证发往旁路接收端 (10.0.1.81) 的 PCMU(PT=0) 流跨过 65535->0->1->2->3... 不断流
   tshark -r test.pcap -Y 'ip.dst == 10.0.1.81 and rtp and (rtp.seq >= 65533 or rtp.seq <= 5)' \
     -T fields -e frame.time -e rtp.p_type -e rtp.ssrc -e rtp.seq | head -n 30

   # 2) 验证发往 FS 主路 (10.0.1.35) 的 PCMA(PT=8) 流跨过 65535->0->1->2->3... 不断流
   tshark -r test.pcap -Y 'ip.dst == 10.0.1.35 and rtp and (rtp.seq >= 65533 or rtp.seq <= 5)' \
     -T fields -e frame.time -e rtp.p_type -e rtp.ssrc -e rtp.seq | head -n 30

   # 3) 验证挂断 delete 响应中的 last RTP seq：1 次回绕后应满足 1*65536 + 末尾seq (ROC=1)
   tshark -r test.pcap -Y 'udp.port == 7890 and frame contains "<坐席侧SIP_Call-ID>" and frame contains "last RTP seq"' \
     -T fields -e data.text
   ```

---

## 七、权威参考文档

- **RFC 3711** — *The Secure Real-time Transport Protocol (SRTP)*（§3.3.1 Packet Index Determination & Appendix A ROC Algorithm）: https://datatracker.ietf.org/doc/html/rfc3711
- **RFC 7714** — *AES-GCM Authenticated Encryption in the Secure Real-time Transport Protocol (SRTP)*: https://datatracker.ietf.org/doc/html/rfc7714
- **RFC 3550** — *RTP: A Transport Protocol for Real-Time Applications*（16-bit Sequence Number & Extended Sequence Number）: https://datatracker.ietf.org/doc/html/rfc3550
- **RFC 5764** — *Datagram Transport Layer Security (DTLS) Extension to Establish Keys for the Secure Real-time Transport Protocol (DTLS-SRTP)*: https://datatracker.ietf.org/doc/html/rfc5764
- **RFC 4028** — *Session Timers in the Session Initiation Protocol (SIP)*: https://datatracker.ietf.org/doc/html/rfc4028
- **Sipwise RTPEngine Commit `84b2d2c30e`** — *MT#55283 fix ext_seq math booboo*: https://github.com/sipwise/rtpengine/commit/84b2d2c30e89573111bf75b2904a93ffc3468ab5
- **Sipwise RTPEngine 官方文档（NG Control Protocol `subscribe request` / Transcoding）**: https://rtpengine.readthedocs.io/en/latest/ng-control-protocol.html
