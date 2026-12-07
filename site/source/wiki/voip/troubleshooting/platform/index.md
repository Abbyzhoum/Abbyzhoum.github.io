---
title: "部署与网络基础设施"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/
description: "容器运行时、Kubernetes DNS、MTU、服务配置和启动。"
collection: {profile: wiki, id: voip}
---

容器运行时、Kubernetes DNS、MTU、服务配置和启动。

- [在 Pod 内定位 DNS 解析失败](/voip/troubleshooting/platform/pod-dns/)
- [首次外呼延迟：定位配置服务请求与 Calico MTU](/voip/troubleshooting/platform/calico-mtu-call-delay/)
- [Docker 网桥与 SIP 对端网段重叠](/voip/troubleshooting/platform/docker-subnet-overlap/)
- [rtpcommand 启动时 Logback 找不到类](/voip/troubleshooting/platform/rtpcommand-logback/)
- [Kubernetes 删除容器失败时查看 Pod 事件](/voip/troubleshooting/platform/container-delete-failed/)
- [NGINX 启动失败：worker_connections 少于监听套接字数](/voip/troubleshooting/platform/nginx-worker-connections/)
- [RTPEngine 启动时报 m4 执行命令被拒绝](/voip/troubleshooting/platform/rtpengine-m4-operation-not-permitted/)
- [同一容器镜像在不同主机上启动结果不同](/voip/troubleshooting/platform/docker-same-image-different-host/)
- [配置服务未下发应宣告的公网地址与端口](/voip/troubleshooting/platform/missing-advertised-endpoint/)
- [RTPEngine 创建 WebSocket 时尝试分配过多文件描述符](/voip/troubleshooting/platform/rtpengine-websocket-nofile/)
- [只有一个节点连不上 MySQL 3306](/voip/troubleshooting/platform/mysql-node-connect-timeout/)

[返回软交换排错目录](/voip/troubleshooting/)
