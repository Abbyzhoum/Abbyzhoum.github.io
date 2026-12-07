---
title: "OpenSIPS 日志出现 curl 错误"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/opensips/rest-curl-error/
description: "在 OpenSIPS 脚本里定位 rest_get、rest_post 等 REST 调用。沿对应路由分支核对目标服务的 DNS、连接超时、TLS 校验和响应码，并用调用时间关联对端日志。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - OpenSIPS 运行与日志
tags:
  - 软交换排错
  - OpenSIPS
---

在 OpenSIPS 脚本里定位 `rest_get`、`rest_post` 等 REST 调用。沿对应路由分支核对目标服务的 DNS、连接超时、TLS 校验和响应码，并用调用时间关联对端日志。

参考：[OpenSIPS · 模块文档](https://opensips.org/docs/modules/)。

[返回 OpenSIPS 运行与日志](/voip/troubleshooting/opensips/)
