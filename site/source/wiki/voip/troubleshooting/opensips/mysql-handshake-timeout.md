---
title: "MySQL 握手读取超时导致 OpenSIPS 连接失败"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/opensips/mysql-handshake-timeout/
description: "OpenSIPS 的 db_mysql 报 2013，失败位置为 handshake: reading initial communication packet。原例在 MySQL 服务端看到反向解析失败，地址解析拖慢了握手。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - OpenSIPS 运行与日志
tags:
  - 软交换排错
  - OpenSIPS
---

OpenSIPS 的 `db_mysql` 报 2013，失败位置为 `handshake: reading initial communication packet`。原例在 MySQL 服务端看到反向解析失败，地址解析拖慢了握手。

先核对服务端日志、连接来源和 DNS 查询耗时。评估 `skip_name_resolve` 前确认账户授权中的 Host 值可以按地址匹配。旧配置里还用过 `skip-host-cache`，含义和可用性取决于版本。

参考：[OpenSIPS · 模块文档](https://opensips.org/docs/modules/)。

[返回 OpenSIPS 运行与日志](/voip/troubleshooting/opensips/)
