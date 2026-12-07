---
title: "首次外呼延迟：定位配置服务请求与 Calico MTU"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/calico-mtu-call-delay/
description: "同一 FreeSWITCH 实例的第一次呼叫在 channel start 之后、进入 dialplan 之前延迟十几秒。第二次使用同一实例时恢复正常，换实例又会出现延迟。改用配置服务的 IP 访问能暂时消除症状。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

同一 FreeSWITCH 实例的第一次呼叫在 channel start 之后、进入 dialplan 之前延迟十几秒。第二次使用同一实例时恢复正常，换实例又会出现延迟。改用配置服务的 IP 访问能暂时消除症状。

- 在 FreeSWITCH 容器中用长请求对照服务调用耗时。
- 用 `ip route get 198.51.100.20` 查看所选路由及路径 MTU 缓存，再对照 `netstat -i`、Calico CNI 配置和 veth MTU。
- 原案例发现 Calico 的 MTU 配置异常，校正为环境适用的 1440 并重新建立相关 Pod 网络后恢复。该值取决于底层链路和封装开销。
- 另一例同阶段的长延迟来自配置服务的数据库慢查询。分别测网络往返和后端耗时。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
