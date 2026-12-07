---
title: "Edge 抓包看不到分机发出的 ACK"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/missing-endpoint-ack/
description: "先确认 Edge 发出的 INVITE 最终响应确实到达分机。检查顶层 Via、实际回包地址和中间网络。如果分机已收到 2xx，再核对它生成的 ACK、响应中的 Contact，以及由 Record-Route 建立的路由集。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

先确认 Edge 发出的 INVITE 最终响应确实到达分机。检查顶层 Via、实际回包地址和中间网络。如果分机已收到 2xx，再核对它生成的 ACK、响应中的 Contact，以及由 Record-Route 建立的路由集。

Edge 单点抓包只能说明该接口没有看到 ACK。必要时对照分机日志或镜像抓包。2xx 的 ACK 与非 2xx 的 ACK 走不同的事务规则。

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
