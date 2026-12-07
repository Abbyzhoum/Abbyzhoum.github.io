---
title: "逐跳分析 SDP 和双向 RTP"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/rtp-capture-walkthrough/
description: "逐跳分析 SDP 和双向 RTP的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

1. 记录主叫、Edge、FreeSWITCH、中继或被叫之间的信令和媒体点位。
2. 对比 INVITE 和带 SDP 的应答，重点核对 `c=`、`m=audio`、payload type 与 `a=ptime`。
3. 在 Wireshark 按双向 RTP Streams 对比各段，再按地址和端口定位哪一段开始丢失或失真。
4. 碰到较长 SIP 报文时，补查 TCP 重组或 UDP 分片现象，确认 SDP 已完整到达。

![脱敏示意图：核对 SIP/SDP 宣告，再对照各段双向 RTP](/voip/troubleshooting/figures/rtp-capture-walkthrough.svg)

参考：[RFC 8866 · SDP](https://www.rfc-editor.org/rfc/rfc8866)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
