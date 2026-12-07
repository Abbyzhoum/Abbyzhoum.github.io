---
title: "中继先返回 183，之后才返回 480"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/sip-status/early-media-then-480/
description: "原记录将远端挂断或号码筛选列作可能原因。检查是否在 183 与 480 之间看到 CANCEL、运营商转接或重新尝试。保留最早返回 480 的跳点、时间和中继的 Reason 头，结合运营商记录判定。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 响应与中继
tags:
  - 软交换排错
  - SIP
---

原记录将远端挂断或号码筛选列作可能原因。检查是否在 183 与 480 之间看到 CANCEL、运营商转接或重新尝试。保留最早返回 480 的跳点、时间和中继的 Reason 头，结合运营商记录判定。

参考：[RFC 3261 §21 · SIP 响应码](https://datatracker.ietf.org/doc/html/rfc3261#section-21)。

[返回 SIP 响应与中继](/voip/troubleshooting/sip-status/)
