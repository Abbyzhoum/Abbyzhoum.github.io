---
title: "183 到达之前 RTPProxy 会话超时，SDP 改写失败"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/rtpproxy-early-session-timeout/
description: "OpenSIPS 执行 answer 时收到端口 0。媒体代理日志显示，183 到达前会话已超时，已分配的端口也被释放。原环境的 RTPProxy 启动参数含 -t 20，缩短了等待时间。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

OpenSIPS 执行 answer 时收到端口 0。媒体代理日志显示，183 到达前会话已超时，已分配的端口也被释放。原环境的 RTPProxy 启动参数含 `-t 20`，缩短了等待时间。

按信令时间线验证后，选用覆盖中继正常早期响应耗时的超时值，并观察端口回收。超时参数与默认值随 RTPProxy 版本确认。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
