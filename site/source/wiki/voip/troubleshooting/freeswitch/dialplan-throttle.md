---
title: "Dialplan 匹配后挂断并出现 Throttle Error"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/dialplan-throttle/
description: "匹配规则后随即挂断时，若日志同时有 Throttle Error，对照当前每秒创建会话数与 SPS 上限。原记录将排查指向 SPS 设置偏低。同步核对最大会话数和资源余量，再按容量结果决定是否调整。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

匹配规则后随即挂断时，若日志同时有 `Throttle Error`，对照当前每秒创建会话数与 SPS 上限。原记录将排查指向 SPS 设置偏低。同步核对最大会话数和资源余量，再按容量结果决定是否调整。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
