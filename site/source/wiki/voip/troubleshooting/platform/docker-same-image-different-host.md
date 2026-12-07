---
title: "同一容器镜像在不同主机上启动结果不同"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/docker-same-image-different-host/
description: "核对实际镜像摘要、架构、运行时版本和启动参数，再对比最先失败的初始化步骤。原记录中，RTPEngine 和 OpenSIPS 容器在旧版 Docker 主机失败，升级运行时后才恢复。记录的 20.10.5 是当时通过复测的版本。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

核对实际镜像摘要、架构、运行时版本和启动参数，再对比最先失败的初始化步骤。原记录中，RTPEngine 和 OpenSIPS 容器在旧版 Docker 主机失败，升级运行时后才恢复。记录的 20.10.5 是当时通过复测的版本。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
