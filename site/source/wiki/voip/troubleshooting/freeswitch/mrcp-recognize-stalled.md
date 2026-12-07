---
title: "ASR 未进入 IN-PROGRESS，通话无法正常结束"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/mrcp-recognize-stalled/
description: "ASR 未进入 IN-PROGRESS，通话无法正常结束的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

```text
[WARNING] mod_unimrcp.c: IN-PROGRESS not received for RECOGNIZE after 5000 ms.
```

原记录发现呼叫控制服务几乎同时发出了识别和结束操作，识别状态发生竞争，FreeSWITCH 随后长时间等待。把 MRCP 请求、响应、完成事件和 SIP BYE 放在同一时间轴，验证异常发生时识别状态是否仍在等待。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
