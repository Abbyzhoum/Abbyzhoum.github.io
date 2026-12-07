---
title: "Core 能抓到 Edge 的 OPTIONS，但应用不响应"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/options-no-response/
description: "Kubernetes 节点上能抓到来自 Edge 的 OPTIONS，但 Core 路由日志未命中。同期 Core 节点之间及配置服务向 Core 发送的探测能够收到 200 OK。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

Kubernetes 节点上能抓到来自 Edge 的 OPTIONS，但 Core 路由日志未命中。同期 Core 节点之间及配置服务向 Core 发送的探测能够收到 200 OK。

分别在节点和 Pod 内抓包，核对服务目标端口、目标 Pod、监听地址与应用日志。原案例中只重启节点上的容器未恢复，重新部署 Core 工作负载后探测恢复。记录足以确认恢复结果，故障点仍需靠两处抓包和服务配置定位。

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
