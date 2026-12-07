---
title: "转接失败并出现 INTERWORKING (127)"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/transfer-interworking/
description: "原案例的目标转接路由点不存在。先从失败通话日志找到实际拨出的转接目标，再检查目标是否在正确的拨号上下文中启用，并逐跳核对号码规整和映射。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

原案例的目标转接路由点不存在。先从失败通话日志找到实际拨出的转接目标，再检查目标是否在正确的拨号上下文中启用，并逐跳核对号码规整和映射。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
