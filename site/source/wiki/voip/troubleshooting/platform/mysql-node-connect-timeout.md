---
title: "只有一个节点连不上 MySQL 3306"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/mysql-node-connect-timeout/
description: "原案例的 MySQL 连接报 2002/110，其他节点运行同组件且连接正常。分别从失败 Pod、宿主机和健康 Pod 检查到数据库的连通性，核对路由、NetworkPolicy、节点防火墙和 MySQL 监听。定位到策略差异后仅修正受影响路径。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

原案例的 MySQL 连接报 2002/110，其他节点运行同组件且连接正常。分别从失败 Pod、宿主机和健康 Pod 检查到数据库的连通性，核对路由、NetworkPolicy、节点防火墙和 MySQL 监听。定位到策略差异后仅修正受影响路径。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
