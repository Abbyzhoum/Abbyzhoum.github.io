---
title: "软交换排错"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/
description: "按故障环节浏览 SIP 信令、媒体、FreeSWITCH、录音和部署排查笔记。"
collection: {profile: wiki, id: voip}
---

按故障所在的环节查找软交换排错笔记。各篇保留故障现象、可核对的线索和验证路径。

地址与标识均使用示例值。IPv4 地址使用 [RFC 5737 保留的文档网段](https://www.rfc-editor.org/rfc/rfc5737)，IPv6 预留前缀参见 [RFC 3849 定义的文档前缀](https://www.rfc-editor.org/rfc/rfc3849)。示意图使用可读的矢量图，日志与配置要点可直接复制。

| 分类 | 覆盖范围 | 篇数 |
| --- | --- | ---: |
| [SIP 信令与路由](/voip/troubleshooting/signaling/) | 注册、OPTIONS、对话内请求、地址转换和传输路径。 | 14 |
| [SIP 响应与中继](/voip/troubleshooting/sip-status/) | 按响应来源、认证、被叫状态和中继路由排查。 | 16 |
| [RTP、SDP 与音频](/voip/troubleshooting/media/) | 媒体协商、RTP 转发、丢包、静音和回铃音。 | 17 |
| [FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/) | 拨号计划、会话容量、UniMRCP 和媒体服务发现。 | 17 |
| [录音与事件同步](/voip/troubleshooting/recording/) | 媒体录音、Kafka 消费、录音回传和回调。 | 5 |
| [软电话与 WebRTC 终端](/voip/troubleshooting/endpoint/) | 运行库、坐席状态、浏览器呼叫和音频设备。 | 8 |
| [OpenSIPS 运行与日志](/voip/troubleshooting/opensips/) | 连接容量、路由表加载、事件、数据库握手及日志。 | 10 |
| [部署与网络基础设施](/voip/troubleshooting/platform/) | 容器运行时、Kubernetes DNS、MTU、服务配置和启动。 | 11 |
