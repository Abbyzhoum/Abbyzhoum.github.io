---
title: "FreeSWITCH 返回 480，日志显示内存不足"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/sip-status/freeswitch-480-memory/
description: "原例的 480 由 FreeSWITCH 发出，同时间窗口有内存不足的证据。对照进程或容器内存曲线、会话量和系统事件，先确定资源不足是否发生在失败前，再按容量和内存占用来源处理。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 响应与中继
tags:
  - 软交换排错
  - SIP
---

原例的 480 由 FreeSWITCH 发出，同时间窗口有内存不足的证据。对照进程或容器内存曲线、会话量和系统事件，先确定资源不足是否发生在失败前，再按容量和内存占用来源处理。

参考：[RFC 3261 §21 · SIP 响应码](https://datatracker.ietf.org/doc/html/rfc3261#section-21)。

[返回 SIP 响应与中继](/voip/troubleshooting/sip-status/)
