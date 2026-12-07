---
title: "TLS 连接失败：两端抓包都显示对方发 RST"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/tls-tcp-rst/
description: "Edge 报 TLS connection ... read failed，并在 TCP 阶段看到疑似分机发来的 RST。分机抓包看到的方向相反。对齐两处抓包的时间、端口、序列号和 TCP 握手状态，再把抓包点移到出口设备两侧。原案例最后定位到中间出口设备。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

Edge 报 `TLS connection ... read failed`，并在 TCP 阶段看到疑似分机发来的 RST。分机抓包看到的方向相反。对齐两处抓包的时间、端口、序列号和 TCP 握手状态，再把抓包点移到出口设备两侧。原案例最后定位到中间出口设备。

![脱敏示意图：分别在分机侧和 Edge 侧采样，定位中途出现的 RST](/voip/troubleshooting/figures/tls-tcp-rst.svg)

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
