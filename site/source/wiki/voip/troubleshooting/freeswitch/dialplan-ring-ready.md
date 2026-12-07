---
title: "Dialplan 中 ring_ready 未按预期振铃"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/dialplan-ring-ready/
description: "ring_ready 用于发送振铃指示。需要随机等待时，用独立的 sleep 动作承载毫秒数。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

`ring_ready` 用于发送振铃指示。需要随机等待时，用独立的 `sleep` 动作承载毫秒数。

```xml
<action application="ring_ready"/>
<action application="sleep" data="${expr(randomize(&amp;x);ceil(random(5000,30000,&amp;x)))}"/>
```

若目标是自定义回铃媒体，另行验证 `ringback` 变量和早期媒体是否生效。抓包时分开检查 180 Ringing 和实际回铃音。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
