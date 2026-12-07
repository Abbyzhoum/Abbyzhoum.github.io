---
title: "DESTINATION_OUT_OF_ORDER 与 FreeSWITCH 会话限速"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/destination-out-of-order/
description: "DESTINATION_OUT_OF_ORDER 与 FreeSWITCH 会话限速的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

```text
[CRIT] switch_core_session.c: Throttle Error!
[CRIT] mod_sofia.c: Error Creating Session
```

两条日志同时出现时，执行 `fs_cli -x status` 检查每秒会话数（SPS）和峰值。原案例中配置的 SPS 上限为 100，状态记录过 115 的峰值。将失败时间与流量尖峰、并发会话数及系统资源对齐，确认具体命中哪一项限制。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
