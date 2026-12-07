---
title: "OpenSIPS 无法发送 Datagram 事件"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/opensips/datagram-event-failed/
description: "日志出现 Cannot raise datagram event due to 1: Operation not permitted。原案例给 Core/Edge 配置了事件转发，但负责接收的组件未启动。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - OpenSIPS 运行与日志
tags:
  - 软交换排错
  - OpenSIPS
---

日志出现 `Cannot raise datagram event due to 1: Operation not permitted`。原案例给 Core/Edge 配置了事件转发，但负责接收的组件未启动。

确认事件订阅目标、监听 socket、进程权限及接收服务状态。启动后触发一次业务事件，对比两端日志确认送达。

参考：[OpenSIPS · 模块文档](https://opensips.org/docs/modules/)。

[返回 OpenSIPS 运行与日志](/voip/troubleshooting/opensips/)
