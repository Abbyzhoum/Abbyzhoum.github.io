---
title: "rtpengine_answer 执行延时"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/slow-rtpengine-answer/
description: "OpenSIPS 告警媒体代理 answer 执行慢。分开测量从 OpenSIPS 到媒体代理的控制请求、代理处理时间，以及后端转发组件的负载。原案例的转发节点内存配置偏小，调整并重启后恢复。用同等并发复测时延与超时率。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

OpenSIPS 告警媒体代理 answer 执行慢。分开测量从 OpenSIPS 到媒体代理的控制请求、代理处理时间，以及后端转发组件的负载。原案例的转发节点内存配置偏小，调整并重启后恢复。用同等并发复测时延与超时率。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
