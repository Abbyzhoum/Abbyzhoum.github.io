---
title: "WAV 放音报 Invalid file format"
date: '2024-09-26 20:35:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/invalid-wav-format/
description: "FreeSWITCH 读取放音文件时报告 Invalid file format [wav]。检查 mod_sndfile 是否已加载，并用已知可播放的 WAV 对照。模块正常时继续核对音频容器、编码、文件可读性和路径大小写。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

FreeSWITCH 读取放音文件时报告 `Invalid file format [wav]`。检查 `mod_sndfile` 是否已加载，并用已知可播放的 WAV 对照。模块正常时继续核对音频容器、编码、文件可读性和路径大小写。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
