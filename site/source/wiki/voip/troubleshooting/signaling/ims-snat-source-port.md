---
title: "SBC 经 SNAT 后源端口变化，IMS 校验失败"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/ims-snat-source-port/
description: "这条 IMS 线路以已注册地址和端口校验呼叫。原案例为双网卡 SBC，经 NAT 发出时使用了动态源端口，和对端已登记的源端点不一致。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

这条 IMS 线路以已注册地址和端口校验呼叫。原案例为双网卡 SBC，经 NAT 发出时使用了动态源端口，和对端已登记的源端点不一致。

分别在内外接口抓 REGISTER 与 INVITE，记录 NAT 前后的源地址、端口和对端要求。修正转换策略后，复测注册、外呼及回包路径。

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
