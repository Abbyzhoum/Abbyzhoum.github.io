---
title: "中继返回 183、408、480 或 487 时怎么查"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/sip-status/trunk-provisional-and-final/
description: "中继返回 183、408、480 或 487 时怎么查的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 响应与中继
tags:
  - 软交换排错
  - SIP
---

- 收到 487 时，先找同一 INVITE 事务是否有 CANCEL，核对发起方和时间。常见顺序是 CANCEL、对 CANCEL 的 200，以及对 INVITE 的 487。
- 183 后才返回 408 或 480 时，检查早期媒体、最终响应的来源、用户是否取消或可能被线路拦截。
- 直接收到 408 或 480 时，记录首个产生该响应的设备，结合中继日志确认下一跳和拒绝条件。

参考：[RFC 3261 §21 · SIP 响应码](https://datatracker.ietf.org/doc/html/rfc3261#section-21)。

[返回 SIP 响应与中继](/voip/troubleshooting/sip-status/)
