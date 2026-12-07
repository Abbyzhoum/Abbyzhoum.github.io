---
title: "预测外呼在接听前 CANCEL 并报 NO_ROUTE_DESTINATION"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/dialer-no-route-destination/
description: "预测外呼时，手机尚未接听，FreeSWITCH 先发出 CANCEL。原记录中日志把排查范围指向拨号模块，重新加载相应模块后恢复。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

预测外呼时，手机尚未接听，FreeSWITCH 先发出 CANCEL。原记录中日志把排查范围指向拨号模块，重新加载相应模块后恢复。

先比对 B-leg 首个错误、拨号计划匹配结果和模块加载状态。其他 `NO_ROUTE_DESTINATION` 案例可能发生在转接或路由查找阶段，按失败的那一段呼叫检查。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
