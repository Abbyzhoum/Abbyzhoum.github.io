---
title: "媒体故障快速排查：无流、单通与卡顿"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/rtp-first-checks/
description: "媒体故障快速排查：无流、单通与卡顿的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

- **一向或两向无 RTP**：核对已经协商的 SDP 地址、端口和流向，逐跳检查路由、NAT 以及媒体代理是否创建了会话。
- **两向都有 RTP**：查看丢包、乱序、抖动和时间戳，按协商的 codec 判断。单点抓包的包间隔能说明到达抖动，端到端单向时延需有对时的两处记录。
- **仅录音异常**：先对照实时媒体与录音处理支路，确认异常发生在哪一层。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
