---
title: "终端免打扰可能返回 480 或 486"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/sip-status/do-not-disturb-480-486/
description: "部分话机开启免打扰后返回 480，部分软电话返回 486。先识别响应是否由被叫终端产生，再检查终端状态和重现触发路径；只看响应码无法确定免打扰已开启。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 响应与中继
tags:
  - 软交换排错
  - SIP
---

部分话机开启免打扰后返回 480，部分软电话返回 486。先识别响应是否由被叫终端产生，再检查终端状态和重现触发路径；只看响应码无法确定免打扰已开启。

参考：[RFC 3261 §21 · SIP 响应码](https://datatracker.ietf.org/doc/html/rfc3261#section-21)。

[返回 SIP 响应与中继](/voip/troubleshooting/sip-status/)
