---
title: "NGINX 启动失败：worker_connections 少于监听套接字数"
date: '2025-03-12 11:23:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/nginx-worker-connections/
description: "NGINX 启动失败：worker_connections 少于监听套接字数的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

```text
1024 worker_connections are not enough for 4003 listening sockets
```

案例中监听套接字有 4003 个，worker 的 1024 连接上限无法覆盖启动所需资源。核对监听配置是否合理，再按预期并发和文件描述符限制调整 `worker_connections`，用 `nginx -t` 验证后检查实际监听结果。原环境采用过 65535，容量应按部署计算。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
