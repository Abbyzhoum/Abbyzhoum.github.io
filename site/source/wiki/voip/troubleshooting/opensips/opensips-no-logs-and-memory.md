---
title: "OpenSIPS 没有日志且启动失败"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/opensips/opensips-no-logs-and-memory/
description: "原案例中 rsyslog 进程占用大量内存，OpenSIPS 无法取得启动所需资源；rsyslog 重启后恢复。先对比进程内存、日志服务状态、系统 OOM 事件和容器资源限制，随后追踪日志积压的原因。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - OpenSIPS 运行与日志
tags:
  - 软交换排错
  - OpenSIPS
---

原案例中 rsyslog 进程占用大量内存，OpenSIPS 无法取得启动所需资源；rsyslog 重启后恢复。先对比进程内存、日志服务状态、系统 OOM 事件和容器资源限制，随后追踪日志积压的原因。

参考：[OpenSIPS · 模块文档](https://opensips.org/docs/modules/)。

[返回 OpenSIPS 运行与日志](/voip/troubleshooting/opensips/)
