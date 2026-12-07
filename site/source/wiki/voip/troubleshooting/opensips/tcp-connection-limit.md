---
title: "OpenSIPS 达到 TCP 连接数上限"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/opensips/tcp-connection-limit/
description: "OpenSIPS 达到 TCP 连接数上限的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - OpenSIPS 运行与日志
tags:
  - 软交换排错
  - OpenSIPS
---

```text
ERROR:core:new_connect: maximum number of connections exceeded: 2048/2048
```

对照同时连接数、连接寿命和文件描述符余量，区分正常峰值、对端反复重连和连接未释放。检查当前部署的 TCP 连接上限及操作系统限制。调整前后记录重连速率和连接数趋势，确认没有持续耗尽。

参考：[OpenSIPS · 模块文档](https://opensips.org/docs/modules/)。

[返回 OpenSIPS 运行与日志](/voip/troubleshooting/opensips/)
