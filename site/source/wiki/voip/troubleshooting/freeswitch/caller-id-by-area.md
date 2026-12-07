---
title: "按被叫归属地选择出局主叫号码"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/caller-id-by-area/
description: "从被叫号码查出归属地，之后按区号映射到允许显示的主叫号码。原笔记中的查询服务同时处理固话与手机号。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

从被叫号码查出归属地，之后按区号映射到允许显示的主叫号码。原笔记中的查询服务同时处理固话与手机号。

把呼叫流程拆为号码归一化、查询归属地、映射主叫和出局验证。查询为空或超时应使用已配置的默认主叫。验证时以出局 INVITE 和中继实际接受的主叫为准。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
