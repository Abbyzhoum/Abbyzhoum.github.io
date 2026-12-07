---
title: "私网中继收到不可达的媒体地址并触发 Media Timeout"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/private-trunk-no-rtp/
description: "SIP 正常接通，但 Edge 给私网中继宣告了它不可达的公网媒体地址。抓包未看到中继回送 RTP，数分钟后 FreeSWITCH 以 Media Timeout 挂断。先修正 SDP 中的可达媒体地址或路由，原案例也通过中继的 RTP 自适应恢复了回流。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

SIP 正常接通，但 Edge 给私网中继宣告了它不可达的公网媒体地址。抓包未看到中继回送 RTP，数分钟后 FreeSWITCH 以 Media Timeout 挂断。先修正 SDP 中的可达媒体地址或路由，原案例也通过中继的 RTP 自适应恢复了回流。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
