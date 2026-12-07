---
title: "TCP 分段过多导致 OpenSIPS 关闭 SIP 连接"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/tcp-message-chunks/
description: "Edge 在响应转发前关闭 TCP 连接，日志显示 Made 4 read attempts but message is not complete yet。沿同一 TCP 流核对数据到达节奏、重组结果和 Content-Length。原环境允许的报文分段读取次数为 4，实际消息"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

Edge 在响应转发前关闭 TCP 连接，日志显示 `Made 4 read attempts but message is not complete yet`。沿同一 TCP 流核对数据到达节奏、重组结果和 Content-Length。原环境允许的报文分段读取次数为 4，实际消息需要更多次读取。

原案例在确认版本支持后调整如下：

```text
modparam("proto_tcp", "tcp_max_msg_chunks", 8)
```

复测大报文和连接复用，并关注是否仍有超时。参数默认值与作用范围以部署版本文档为准。

参考：[OpenSIPS · proto_tcp 模块](https://www.opensips.org/html/docs/modules/3.4.x/proto_tcp.html)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
