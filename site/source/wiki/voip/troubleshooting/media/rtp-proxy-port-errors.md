---
title: "RTPProxy 返回端口 0，或 RTPEngine 报端口耗尽"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/rtp-proxy-port-errors/
description: "RTPProxy 返回端口 0，或 RTPEngine 报端口耗尽的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

- RTPProxy 返回 `incorrect port 0 in reply from rtp proxy` 时，按对应信令腿对照 offer/answer 的 Call-ID 和 From/To tag，尤其检查 B2BUA 是否为两腿使用了不同标识。
- RTPEngine 报 `Ran out of ports` 时，查看配置的媒体端口范围、当前会话量和过期会话的回收情况。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
