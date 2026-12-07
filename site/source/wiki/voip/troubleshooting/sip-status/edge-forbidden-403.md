---
title: "Edge 返回 403：区分网关与本地域路由"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/sip-status/edge-forbidden-403/
description: "在 Edge 日志确认请求进入了哪个路由分支，再检查来源是否匹配已登记网关、本地域和受信任的 Core。原部署对已识别的 Core 使用独立路径。抓包核对实际源地址，尤其是经过 NAT 或 Kubernetes Service 的流量。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 响应与中继
tags:
  - 软交换排错
  - SIP
---

在 Edge 日志确认请求进入了哪个路由分支，再检查来源是否匹配已登记网关、本地域和受信任的 Core。原部署对已识别的 Core 使用独立路径。抓包核对实际源地址，尤其是经过 NAT 或 Kubernetes Service 的流量。

参考：[RFC 3261 §21 · SIP 响应码](https://datatracker.ietf.org/doc/html/rfc3261#section-21)。

[返回 SIP 响应与中继](/voip/troubleshooting/sip-status/)
