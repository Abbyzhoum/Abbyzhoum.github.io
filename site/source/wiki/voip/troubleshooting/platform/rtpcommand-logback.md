---
title: "rtpcommand 启动时 Logback 找不到类"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/rtpcommand-logback/
description: "启动日志指向 logback.xml 中声明了当前应用不存在的类。原案例误用了另一服务的日志配置。将配置换成本组件对应版本，检查启动和日志输出均正常。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

启动日志指向 `logback.xml` 中声明了当前应用不存在的类。原案例误用了另一服务的日志配置。将配置换成本组件对应版本，检查启动和日志输出均正常。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
