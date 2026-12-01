---
title: edge侧无上行RTP流-MEDIA_TIMEOUT604挂断
date: '2026-08-28 18:21:53'
permalink: voip/rtpengine/故障排查/edge侧无上行RTP流-MEDIA-TIMEOUT604挂断/
categories:
  - VoIP
  - RTPEngine
tags:
  - RTPEngine
  - RTP
  - 故障排查
updated: '2026-08-28 18:21:53'
collection: {profile: wiki, id: voip}
---

# edge 侧浏览器无上行 RTP 流导致 MEDIA_TIMEOUT 604 挂断

> **涉及日志**
> - 节点：k8s-node-vmoxxr-jvpifpzg2k（rtpengine 本机媒体地址 192.168.2.63）
> - Call-ID：`19408989-1d5b-1240-a586-fa163ec7b782`
> - 时间：2026-08-28 16:12:48 建立媒体 → 16:15:45 收到 delete（信令侧同时发出 BYE `cause=604 MEDIA_TIMEOUT`）→ 16:15:55 输出最终统计后释放，通话时长约 3:07
> - 涉及 tag：`gmktr3l08l` / `v2Bp78ZHjcpmF`（正常组）、`17b23c16-…` / `1e409026-…`（异常组，对端 192.168.159.134 即 edge/浏览器侧）
>
> ```log
> Aug 28 16:12:53.009418 rtpengine[51]: INFO: [19408989-…/gmktr3l08l/1 port 36466]: [core] Confirmed peer address as 192.168.200.33:62091
> Aug 28 16:12:53.009448 rtpengine[51]: WARNING: [19408989-…/gmktr3l08l/1 port 36466]: [core] No support for kernel packet forwarding available (interface to kernel module not open)   ← 无害告警：未加载内核转发模块，走用户态转发，与本故障无关
> Aug 28 16:12:53.009638 rtpengine[51]: INFO: [19408989-…/v2Bp78ZHjcpmF/1 port 39412]: [core] Confirmed peer address as 192.168.2.6:22398
> Aug 28 16:12:53.009665 rtpengine[51]: WARNING: [19408989-…/v2Bp78ZHjcpmF/1 port 39412]: [core] No support for kernel packet forwarding available (interface to kernel module not open)
> Aug 28 16:12:53.789768 rtpengine[51]: INFO: [19408989-…/v2Bp78ZHjcpmF/1 port 39413]: [core] Confirmed peer address as 192.168.2.6:22399
> Aug 28 16:12:53.789877 rtpengine[51]: WARNING: [19408989-…/v2Bp78ZHjcpmF/1 port 39413]: [core] No support for kernel packet forwarding available (interface to kernel module not open)
> Aug 28 16:12:54.729539 rtpengine[51]: INFO: [19408989-…/1e409026-…/1 port 34729]: [core] Confirmed peer address as 192.168.159.134:14328   ← 只在 RTCP 端口上确认了对端地址，RTP 端口 34728 全程未确认
> Aug 28 16:12:54.729555 rtpengine[51]: WARNING: [19408989-…/1e409026-…/1 port 34729]: [core] No support for kernel packet forwarding available (interface to kernel module not open)
> Aug 28 16:12:55.313487 rtpengine[51]: INFO: [19408989-…/17b23c16-…/1 port 24331]: [core] Confirmed peer address as 192.168.159.134:14326   ← 同上，RTP 端口 24330 全程未确认
> Aug 28 16:12:55.313502 rtpengine[51]: WARNING: [19408989-…/17b23c16-…/1 port 24331]: [core] No support for kernel packet forwarding available (interface to kernel module not open)
> Aug 28 16:15:45.042199 rtpengine[51]: INFO: [19408989-…]: [control] Received command 'delete' from 192.168.2.63:45553   ← 上层（SBC/FS）判定媒体超时，主动拆除
> Aug 28 16:15:45.042462 rtpengine[51]: INFO: [19408989-…]: [core] Scheduling deletion of call branch 'gmktr3l08l' (via-branch '') in 10 seconds
> Aug 28 16:15:45.042491 rtpengine[51]: INFO: [19408989-…]: [core] Scheduling deletion of call branch 'v2Bp78ZHjcpmF' (via-branch '') in 10 seconds
> Aug 28 16:15:45.042501 rtpengine[51]: INFO: [19408989-…]: [core] Scheduling deletion of entire call in 10 seconds
> Aug 28 16:15:45.042539 rtpengine[51]: INFO: [19408989-…]: [control] Replying to 'delete' from 192.168.2.63:45553 (elapsed time 0.000295 sec)
> Aug 28 16:15:45.373057 rtpengine[51]: INFO: [19408989-…]: [control] Received command 'unsubscribe' from 192.168.44.109:44456   ← 订阅方（录音/ASR 类服务）同步取消订阅
> Aug 28 16:15:45.373087 rtpengine[51]: INFO: [19408989-…]: [control] Replying to 'unsubscribe' from 192.168.44.109:44456 (elapsed time 0.000016 sec)
> Aug 28 16:15:55.730919 rtpengine[51]: INFO: [19408989-…]: [core] Final packet stats:
> Aug 28 16:15:55.730933 rtpengine[51]: INFO: [19408989-…]: [core] --- Tag 'v2Bp78ZHjcpmF', created 3:07 ago for branch ''
> Aug 28 16:15:55.730951 rtpengine[51]: INFO: [19408989-…]: [core] ------ Media #1 (audio over RTP/AVP) using PCMA/8000
> Aug 28 16:15:55.730959 rtpengine[51]: INFO: [19408989-…]: [core] --------- Port 192.168.2.63:39412 <> 192.168.2.6:22398, SSRC 11eec378, in 8697 p, 1495884 b, 0 e, 10 ts, out 5727 p, 985044 b, 0 e   ← 正常：双向有流
> Aug 28 16:15:55.730963 rtpengine[51]: INFO: [19408989-…]: [core] --------- Port 192.168.2.63:39413 <> 192.168.2.6:22399 (RTCP), SSRC 11eec378, in 160 p, 17920 b, 0 e, 11 ts, out 44 p, 1888 b, 0 e
> Aug 28 16:15:55.730967 rtpengine[51]: INFO: [19408989-…]: [core] --- SSRC 11eec378
> Aug 28 16:15:55.730970 rtpengine[51]: INFO: [19408989-…]: [core] ------ Average MOS 4.3, lowest MOS 4.3 (at 0:08), highest MOS 4.3 (at 0:08) lost:0
> Aug 28 16:15:55.730974 rtpengine[51]: INFO: [19408989-…]: [core] ------ respective (avg/min/max) jitter 3/7/7 ms, RTT-e2e 46.5/67.8/67.8 ms, RTT-dsct 0.3/20.4/20.4 ms, packet loss 0/0/0%
> Aug 28 16:15:55.730977 rtpengine[51]: INFO: [19408989-…]: [core] --- Tag 'gmktr3l08l', created 3:07 ago for branch ''
> Aug 28 16:15:55.730982 rtpengine[51]: INFO: [19408989-…]: [core] ------ Media #1 (audio over RTP/SAVPF) using PCMA/8000
> Aug 28 16:15:55.730987 rtpengine[51]: INFO: [19408989-…]: [core] --------- Port 192.168.2.63:36466 <> 192.168.200.33:62091, SSRC 740a8c3c, in 5771 p, 986932 b, 8 e, 71 ts, out 8851 p, 1655569 b, 0 e   ← 正常：双向有流，MOS 4.3
> Aug 28 16:15:55.730990 rtpengine[51]: INFO: [19408989-…]: [core] --- SSRC 740a8c3c
> Aug 28 16:15:55.730993 rtpengine[51]: INFO: [19408989-…]: [core] ------ Average MOS 4.3, lowest MOS 4.3 (at 0:08), highest MOS 4.3 (at 0:08) lost:0
> Aug 28 16:15:55.730996 rtpengine[51]: INFO: [19408989-…]: [core] ------ respective (avg/min/max) jitter 2/0/0 ms, RTT-e2e 50.1/67.6/67.6 ms, RTT-dsct 47.6/47.3/47.3 ms, packet loss 0/0/0%
> Aug 28 16:15:55.730999 rtpengine[51]: INFO: [19408989-…]: [core] --- Tag '17b23c16-…', created 3:06 ago for branch ''
> Aug 28 16:15:55.731004 rtpengine[51]: INFO: [19408989-…]: [core] ------ Media #1 (audio over RTP/AVP) using unknown codec   ★ 编码未知 = 从未收到过 RTP，无从识别
> Aug 28 16:15:55.731008 rtpengine[51]: INFO: [19408989-…]: [core] --------- Port 192.168.2.63:24330 <> 192.168.159.134:14325, SSRC 0, in 0 p, 0 b, 0 e, 186 ts, out 8697 p, 1495884 b, 0 e   ★ 爆点：edge 输入侧整通 0 包 0 字节
> Aug 28 16:15:55.731013 rtpengine[51]: INFO: [19408989-…]: [core] --------- Port 192.168.2.63:24331 <> 192.168.159.134:14326 (RTCP), SSRC 4e8dbd16, in 36 p, 2304 b, 0 e, 13 ts, out 160 p, 17920 b, 0 e   ← RTCP 反而有来包，说明 UDP 通路是通的
> Aug 28 16:15:55.731017 rtpengine[51]: INFO: [19408989-…]: [core] --- Tag '1e409026-…', created 3:06 ago for branch ''
> Aug 28 16:15:55.731020 rtpengine[51]: INFO: [19408989-…]: [core] ------ Media #1 (audio over RTP/AVP) using unknown codec
> Aug 28 16:15:55.731024 rtpengine[51]: INFO: [19408989-…]: [core] --------- Port 192.168.2.63:34728 <> 192.168.159.134:14327, SSRC 0, in 0 p, 0 b, 0 e, 186 ts, out 5727 p, 985044 b, 0 e   ★ 同样：输入 0 包，输出正常
> Aug 28 16:15:55.731028 rtpengine[51]: INFO: [19408989-…]: [core] --------- Port 192.168.2.63:34729 <> 192.168.159.134:14328 (RTCP), SSRC 978ddb1, in 26 p, 1664 b, 0 e, 71 ts, out 44 p, 1888 b, 0 e   ← RTCP 有来包
> ```
>
> **关键观察**
> 1. 同一通话四条 leg 分两组：`gmktr3l08l` ↔ `v2Bp78ZHjcpmF` 双向有流、MOS 4.3、丢包 0%，服务端媒体转发完全正常；异常只集中在 192.168.159.134（edge/浏览器侧）两条 leg 上
> 2. 异常 leg 的 RTP **in 0 p / 0 b**（整个 3 分钟），但 **out 正常**（8697 p / 5727 p，恰好等于健康 leg 的 in 值），且 RTCP 有来包（36 p / 26 p）
> 3. 地址学习只发生在 RTCP 端口（24331 / 34729 被确认），RTP 端口（24330 / 34728）全程未出现 Confirmed peer address
> 4. 16:15:45 上层发送 delete，信令侧同时发出 BYE `Reason: SIP;cause=604;text="MEDIA_TIMEOUT"`（见下方时序图红框）
>
> ![edge_timeout](/voip/images/edge_timeout.jpg)

## 0. 原因分析

**爆点位置**：`192.168.2.63:24330 <> 192.168.159.134:14325` 与 `192.168.2.63:34728 <> 192.168.159.134:14327` 两条 leg 的 RTP 输入方向，整通 0 包 0 字节。

**根因**：edge/浏览器侧只向 rtpengine 发送 RTCP、从未发送 RTP 上行媒体流。服务端（rtpengine）持续向 edge 侧转发了全部下行媒体（out 8697 p / 5727 p），但收不到任何上行，上层 SBC/FreeSWITCH 的媒体超时计时器到期，主动发出 BYE（`cause=604 MEDIA_TIMEOUT`）并调用 rtpengine delete 拆除会话。同节点另一组流 MOS 4.3、双向正常，可排除 rtpengine 进程与节点网络整体故障。

### 0.1 为什么判定是浏览器侧没发流，而不是网络不通

- RTCP 与 RTP 使用同一目标地址族的相邻端口，走同一条 NAT/防火墙路径。若网络阻断，两者应同时中断
- 实际 RTCP 正常到达（36 p / 26 p），且 rtpengine 成功在 RTCP 端口上学习并确认了对端地址，说明 **UDP 通路与端口放行均正常**
- RTP 端口却 0 包 —— 说明对端根本没发 RTP，或把 RTP 发去了别处。指向发送端行为：浏览器音频 track 被禁用/未采集、SDP 方向属性协商成了单向（sendonly/inactive/recvonly）、或 ICE 重协商后 RTP 选择了不同的候选地址
- `using unknown codec` 佐证：rtpengine 靠收到的 RTP 头部识别编码，一个包都没收到所以永远 unknown

### 0.2 为什么通话持续了约 3 分钟才挂断

- 信令时序图显示 16:14:19 有一轮 UPDATE / 200 OK 重协商，16:15:45 即发 BYE，间隔约 86 秒，时间上与「重协商后媒体仍未恢复、超时计时器到期」吻合
- 待确认项：结合 FreeSWITCH 侧 media timeout 配置（如 `rtp-timeout-sec`）核实计时起点是接通时刻还是重协商时刻；浏览器侧静音场景下部分实现只停发 RTP 不停发 RTCP，同样会呈现本例特征

## 1. 修复方案

根因在浏览器/edge 客户端侧，服务端定位动作为排查与防护：

**浏览器侧（重点）**
- 复现时打开 `chrome://webrtc-internals`（Edge 为 `edge://webrtc-internals`），检查 outbound-rtp 的 `packetsSent`/`bytesSent` 是否恒为 0、`audioLevel` 是否为静音、track 的 `enabled`/`muted` 状态
- 核对本 leg 的 SDP 方向属性是否为 `sendrecv`（若被协商成 `recvonly` 则浏览器合法地不发 RTP）
- 检查麦克风采集：getUserMedia 是否成功、设备权限、以及重协商（UPDATE）后 track 是否被业务代码误替换/禁用

**edge 侧**
- 在 192.168.159.134 上抓包确认 RTP 去向：`tcpdump -ni any udp and port 14325 or udp port 14327`，看浏览器是否在向协商以外的地址/端口发送 RTP

**服务端（防护与参数核实）**
- 核实 FreeSWITCH 媒体超时参数与预期一致：`fs_cli -x "sofia status profile internal"` 查看 `RTP-Timeout` 相关项（或 profile 配置里的 `rtp-timeout-sec`）
- rtpengine 侧默认不因无媒体主动挂断（由信令层决策），无需改动

## 2. 验证修复

1. 复现同类通话，通话中用 [rtpcommand查询-咨询转接未推流ASR](voip/project/jsbc/故障排查/rtpcommand查询-咨询转接未推流ASR/) 中的 rtpcommand 方法按 call-id → tag 查询该 leg：
   - **修复前**：`17b23c16`/`1e409026` 类 tag 的输入 packets/bytes 恒为 0，仅 RTCP 计数增长
   - **修复后**：输入 packets/bytes 随通话时间持续增长，编码显示为 `PCMA/8000` 而非 unknown
2. 浏览器 webrtc-internals 中 outbound-rtp `packetsSent` 持续递增
3. 信令侧抓包/时序图中不再出现 `Reason: SIP;cause=604;text="MEDIA_TIMEOUT"`，通话可正常保持到任一方主动挂断

## 3. RFC 与参考文档

### 3.1 媒体传输规范
- **RFC 3550**（RTP/RTCP 传输协议）：RTCP SR/RR 的发送与参与者超时判定；本例中 RTCP 独立于 RTP 正常到达的判断依据
- **RFC 3551**（RTP payload）：PCMA/8000 的载荷格式与静音处理（comfort noise / 静音时仍应发 RTP）

### 3.2 信令规范
- **RFC 3261**（SIP）：BYE 请求的会话拆除语义
- **RFC 3326**（SIP Reason 头字段）：`Reason: SIP;cause=604;text="MEDIA_TIMEOUT"` 的编码方式与用途
- **RFC 3311**（SIP UPDATE）：会话建立后不改变会话状态的重协商，对应 16:14:19 的 UPDATE/200

### 3.3 SDP / ICE / WebRTC 规范
- **RFC 4566**（SDP）：`sendrecv`/`sendonly`/`recvonly`/`inactive` 方向属性语义
- **RFC 8445**（ICE）：候选地址选择，重协商后 RTP 改走其他候选会导致本例「RTP 丢失、RTCP 仍在」的现象
- **RFC 5763 / RFC 5764**（DTLS-SRTP）：正常 WebRTC leg（gmktr3l08l，RTP/SAVPF）的加密媒体协商
- **RFC 8825**（WebRTC 总体架构）：浏览器媒体采集与发送链路

### 3.4 实现层参考
- rtpengine 官方文档：`No support for kernel packet forwarding` 为未加载内核模块时的常规降级提示（用户态转发），非故障
- FreeSWITCH Wiki（Sofia Configuration）：`rtp-timeout-sec` 等媒体超时参数
- Chrome/Edge `webrtc-internals` 导出的 getStats 指标说明

## 4. 附录

### 4.1 关键日志锚点

| 时间 | 日志内容 | 说明 |
| --- | --- | --- |
| 16:12:53 | Confirmed peer address as 192.168.2.6:22398 | 正常组 leg 地址学习成功 |
| 16:12:54.729539 | Confirmed peer address as 192.168.159.134:14328 | 异常组：仅 RTCP 端口(34729)确认对端 |
| 16:12:55.313487 | Confirmed peer address as 192.168.159.134:14326 | 异常组：仅 RTCP 端口(24331)确认对端 |
| 16:15:45.042199 | Received command 'delete' from 192.168.2.63:45553 | 上层判定媒体超时，拆除会话 |
| 16:15:55.731008 | Port 192.168.2.63:24330 <> 192.168.159.134:14325 … in 0 p, 0 b | ★ 核心 evidence：edge 输入侧 0 包 0 字节 |
| 16:15:55.731024 | Port 192.168.2.63:34728 <> 192.168.159.134:14327 … in 0 p, 0 b | ★ 第二条异常 leg 同样 0 包 |

### 4.2 相关文档

- [rtpcommand查询-咨询转接未推流ASR](voip/project/jsbc/故障排查/rtpcommand查询-咨询转接未推流ASR/) —— 用 rtpcommand 按方向查收发统计的通用方法，本文验证步骤复用
- [jsbc 部署](voip/project/jsbc/jsbc-部署/)
- [jsbc 新增监控](voip/project/jsbc/jsbc-新增监控/)
