---
title: "FreeSWITCH 503 Maximum Calls in Progress"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/freeswitch-503-capacity/
description: "同时核对 max-sessions、SPS、空闲 CPU 阈值和 Sofia profile 对 OPTIONS 与 INVITE 的处理。原压测场景为每秒 100 通、最高 300 并发，只有部分请求失败。这个观测值不能作为所有部署的固定上限。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

同时核对 `max-sessions`、SPS、空闲 CPU 阈值和 Sofia profile 对 OPTIONS 与 INVITE 的处理。原压测场景为每秒 100 通、最高 300 并发，只有部分请求失败。这个观测值不能作为所有部署的固定上限。

用 `fs_cli -x status` 将失败的 SIP 请求和每秒会话量、并发峰值及 CPU 对齐，分段增加压测流量验证哪个限制最先触发。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
