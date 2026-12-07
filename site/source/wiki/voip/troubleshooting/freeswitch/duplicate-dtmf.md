---
title: "FreeSWITCH 收到重复 DTMF 按键"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/duplicate-dtmf/
description: "日志里同一次按键既有 RTP telephone-event，也有带内检测。检查 Sofia profile 的 DTMF 模式，以及拨号计划中是否调用了 start_dtmf。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

日志里同一次按键既有 RTP telephone-event，也有带内检测。检查 Sofia profile 的 DTMF 模式，以及拨号计划中是否调用了 `start_dtmf`。

原案例移除带内检测动作并执行 `reloadxml` 后，重复事件消失。用一次按键、再用两个不同按键复测 IVR，确认只记录一次事件且号码正确。

参考：[RFC 4733 · RTP 电话事件](https://www.rfc-editor.org/rfc/rfc4733)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
