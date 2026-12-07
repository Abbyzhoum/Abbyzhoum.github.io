---
title: "From 用户名出现 null"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/from-username-null/
description: "上游呼叫控制服务的 displayOrigin 为空，Edge 收到的 From 用户名随之显示为 null。对照上游输入、构造 SIP URI 处和 Edge 入站抓包，确认空值首次出现的位置。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

上游呼叫控制服务的 `displayOrigin` 为空，Edge 收到的 From 用户名随之显示为 `null`。对照上游输入、构造 SIP URI 处和 Edge 入站抓包，确认空值首次出现的位置。

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
