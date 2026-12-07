---
title: "SIP 476 Unresolvable Destination：检查中继地址"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/sip-status/unresolvable-destination-476/
description: "原环境中 476 由路由组件产生，排查发现配置了错误的中继地址。先确认产生 476 的设备，再验证 DNS 解析、目的主机、端口及传输协议。参考该实现对自定义错误码的说明。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 响应与中继
tags:
  - 软交换排错
  - SIP
---

原环境中 476 由路由组件产生，排查发现配置了错误的中继地址。先确认产生 476 的设备，再验证 DNS 解析、目的主机、端口及传输协议。参考该实现对自定义错误码的说明。

参考：[RFC 3261 §21 · SIP 响应码](https://datatracker.ietf.org/doc/html/rfc3261#section-21)。

[返回 SIP 响应与中继](/voip/troubleshooting/sip-status/)
