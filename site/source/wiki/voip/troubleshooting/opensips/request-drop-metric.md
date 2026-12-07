---
title: "OpenSIPS 请求丢弃率告警"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/opensips/request-drop-metric/
description: "先确认监控规则如何定义“丢弃”。原环境将脚本处理后提前 exit、未向下游转发的请求计入指标，包含脚本主动拒绝的请求。按时间段对照收到的请求数、响应码、路由分支和真实转发失败数。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - OpenSIPS 运行与日志
tags:
  - 软交换排错
  - OpenSIPS
---

先确认监控规则如何定义“丢弃”。原环境将脚本处理后提前 `exit`、未向下游转发的请求计入指标，包含脚本主动拒绝的请求。按时间段对照收到的请求数、响应码、路由分支和真实转发失败数。

参考：[OpenSIPS · 模块文档](https://opensips.org/docs/modules/)。

[返回 OpenSIPS 运行与日志](/voip/troubleshooting/opensips/)
