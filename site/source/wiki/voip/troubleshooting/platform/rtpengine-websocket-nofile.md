---
title: "RTPEngine 创建 WebSocket 时尝试分配过多文件描述符"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/rtpengine-websocket-nofile/
description: "RTPEngine 创建 WebSocket 时尝试分配过多文件描述符的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

```text
ERR: [http] libwebsockets: OOM allocating 10737741016 fds
ERR: [http] Failed to start websocket listener: Failed to create LWS context
```

原环境的 Docker 服务把 `LimitNOFILE` 设为 `infinity`。核对容器实际看到的 soft/hard limit。按目标并发指定有限的 `--ulimit nofile=2560:2560` 后，原容器成功启动。示例数值适用于当时环境，实际取值应同时覆盖监听和并发连接需要。

参考：[libwebsockets issue 2449](https://github.com/warmcat/libwebsockets/issues/2449)。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
