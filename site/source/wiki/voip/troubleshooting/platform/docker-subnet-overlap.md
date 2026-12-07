---
title: "Docker 网桥与 SIP 对端网段重叠"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/docker-subnet-overlap/
description: "SBC 收得到某对端的 SIP 请求，但对端看不到 SBC 的响应和 OPTIONS。宿主机抓包只见到针对该对端的 ARP 请求，路由表把对端地址匹配到了 Docker 本地网段。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

SBC 收得到某对端的 SIP 请求，但对端看不到 SBC 的响应和 OPTIONS。宿主机抓包只见到针对该对端的 ARP 请求，路由表把对端地址匹配到了 Docker 本地网段。

用 `ip route get 203.0.113.40` 确认命中的接口，并对照 Docker 网桥配置（例如 daemon.json 中的 `bip`）。调整到与现有网络无重叠的网段后重新建立容器网络，再检查 ARP、出站接口和 SIP 往返。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
