---
title: "配置服务未下发应宣告的公网地址与端口"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/missing-advertised-endpoint/
description: "先核对节点地址表（原例为 node_address）的 public_ip 和对应端口在当前版本的存储格式。数据库数据正确时，继续从配置服务的读取结果、渲染产物到实际 SIP/SDP 逐层检查。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

先核对节点地址表（原例为 `node_address`）的 `public_ip` 和对应端口在当前版本的存储格式。数据库数据正确时，继续从配置服务的读取结果、渲染产物到实际 SIP/SDP 逐层检查。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
