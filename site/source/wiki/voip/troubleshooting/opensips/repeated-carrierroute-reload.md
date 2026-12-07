---
title: "OpenSIPS 周期性输出 carrierroute reload"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/opensips/repeated-carrierroute-reload/
description: "在 SIP 路由脚本中搜索调用重载的 timer_route，将日志间隔与定时周期对照。原环境用它刷新注册型网关相关路由。调整周期或者关闭定时任务前，确认网关状态变更还有可用的刷新机制。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - OpenSIPS 运行与日志
tags:
  - 软交换排错
  - OpenSIPS
---

在 SIP 路由脚本中搜索调用重载的 `timer_route`，将日志间隔与定时周期对照。原环境用它刷新注册型网关相关路由。调整周期或者关闭定时任务前，确认网关状态变更还有可用的刷新机制。

参考：[OpenSIPS · 模块文档](https://opensips.org/docs/modules/)。

[返回 OpenSIPS 运行与日志](/voip/troubleshooting/opensips/)
