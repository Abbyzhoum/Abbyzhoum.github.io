---
title: "外呼正常但来话 404：分机注册已过期"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/sip-status/register-expired-404/
description: "话机配置的注册周期为 3600 秒，Core 最多接受 180 秒。服务端清理到期绑定后，话机仍显示已注册，导致呼入查不到 Contact。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 响应与中继
tags:
  - 软交换排错
  - SIP
---

话机配置的注册周期为 3600 秒，Core 最多接受 180 秒。服务端清理到期绑定后，话机仍显示已注册，导致呼入查不到 Contact。

以 REGISTER 的 200 OK 中对应 Contact 的 `expires` 值为准，按同一终端核对它是否及时刷新，再在服务端验证绑定和来话结果。

参考：[RFC 3261 §21 · SIP 响应码](https://datatracker.ietf.org/doc/html/rfc3261#section-21)。

[返回 SIP 响应与中继](/voip/troubleshooting/sip-status/)
