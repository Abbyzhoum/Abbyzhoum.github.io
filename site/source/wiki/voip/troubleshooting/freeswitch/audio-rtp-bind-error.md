---
title: "FreeSWITCH 绑定 RTP 端口失败并返回 488"
date: '2024-08-13 11:15:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/audio-rtp-bind-error/
description: "呼入时，FreeSWITCH 日志显示 AUDIO RTP REPORTS ERROR，同时出现 Bind Error! 192.0.2.30:18336 一类错误，呼叫返回 488。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

呼入时，FreeSWITCH 日志显示 `AUDIO RTP REPORTS ERROR`，同时出现 `Bind Error! 192.0.2.30:18336` 一类错误，呼叫返回 488。

该案例中，UniMRCP 的媒体端口范围与正常通话的 RTP 端口范围重叠。用端口占用和日志验证冲突后，给两套端口池分配不重叠的范围，验证普通通话与 ASR 并发均能建立媒体。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
