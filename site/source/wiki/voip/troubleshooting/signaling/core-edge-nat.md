---
title: "Edge 因连接跟踪的地址转换拒绝 Core"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/core-edge-nat/
description: "Core 请求返回 403 Forbidden IP。Edge 的应用日志看到请求来自本机转换后的地址和端口（案例中为 30999），与 Core 宣告的来源不符。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

Core 请求返回 403 Forbidden IP。Edge 的应用日志看到请求来自本机转换后的地址和端口（案例中为 30999），与 Core 宣告的来源不符。

用 `conntrack -L` 对照原始与应答方向的元组。原案例发现服务端口 18627 与 30999 之间有转换记录，且节点缺少 `conntrack-tools`。修复依赖后，针对异常记录清理并重新建立服务转发。清理前用抓包锁定相关五元组，复测请求的源地址及 403 是否消失。

![脱敏示意图：Core 经 Service 转发至 Edge 后，来源校验失败](/voip/troubleshooting/figures/core-edge-nat.svg)

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
