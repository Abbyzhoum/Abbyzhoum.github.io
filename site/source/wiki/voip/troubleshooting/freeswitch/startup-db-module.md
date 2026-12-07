---
title: "FreeSWITCH 启动时连接数据库失败"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/startup-db-module/
description: "从启动日志定位尝试连接数据库的模块和 DSN，再检查网络、端口和数据库权限。若确认该环境无需该模块，可调整模块加载配置，重启验证；仍有业务依赖时，应修复连接并验证模块加载和业务状态。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

从启动日志定位尝试连接数据库的模块和 DSN，再检查网络、端口和数据库权限。若确认该环境无需该模块，可调整模块加载配置，重启验证；仍有业务依赖时，应修复连接并验证模块加载和业务状态。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
