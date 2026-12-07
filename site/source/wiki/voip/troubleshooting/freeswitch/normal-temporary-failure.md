---
title: "外呼只有 A-leg，随后报 NORMAL_TEMPORARY_FAILURE"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/normal-temporary-failure/
description: "日志显示 external profile 未能选择 Core 目标。原记录通过检查 distributor XML 找到目标地址尾部意外多出的反斜杠，修正后外呼恢复。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

日志显示 external profile 未能选择 Core 目标。原记录通过检查 distributor XML 找到目标地址尾部意外多出的反斜杠，修正后外呼恢复。

复测时从通道名和出站 INVITE 确认目标地址已经解析，B-leg 确实发出。该错误还可能来自其他目标解析或资源问题，可参照[已有外呼失败案例](/voip/fs/故障排查/外呼失败-NORMAL-TEMPORARY-FAILURE/)检查。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
