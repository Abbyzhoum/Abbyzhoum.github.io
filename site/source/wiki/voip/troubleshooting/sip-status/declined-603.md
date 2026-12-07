---
title: "SIP 603 Declined：检查被叫拒绝及来源策略"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/sip-status/declined-603/
description: "先用多点抓包定位最早生成 603 的设备。原环境检查发现被叫侧可能按来电身份或受信来源拒绝呼叫。核对 From 的用户、域和实际来源地址是否符合对接约定，由策略所有者确认允许的身份或地址后复测。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 响应与中继
tags:
  - 软交换排错
  - SIP
---

先用多点抓包定位最早生成 603 的设备。原环境检查发现被叫侧可能按来电身份或受信来源拒绝呼叫。核对 From 的用户、域和实际来源地址是否符合对接约定，由策略所有者确认允许的身份或地址后复测。

参考：[RFC 3261 §21 · SIP 响应码](https://datatracker.ietf.org/doc/html/rfc3261#section-21)。

[返回 SIP 响应与中继](/voip/troubleshooting/sip-status/)
