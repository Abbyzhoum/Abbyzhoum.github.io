---
title: "UniMRCP 的 RTP 端口超出配置范围"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/unimrcp-port-range/
description: "原版本按步长 2 推进端口游标，并仅在新值等于上界时回绕。若起始端口与上界奇偶性不同，游标可能跳过上界。旧记录中的范围为 40001–45000，恰好满足奇偶不同。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

原版本按步长 2 推进端口游标，并仅在新值等于上界时回绕。若起始端口与上界奇偶性不同，游标可能跳过上界。旧记录中的范围为 40001–45000，恰好满足奇偶不同。

查看实际安装版本的端口分配逻辑，用一致的奇偶性对齐边界或升级到已修复的版本。验证端口在高并发和多次释放后仍留在分配池中，并检查 RTCP 使用相邻端口的边界。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
