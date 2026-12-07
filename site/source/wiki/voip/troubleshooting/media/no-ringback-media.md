---
title: "正常接通有声，但接通前没有回铃音"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/no-ringback-media/
description: "先区分 180 后终端本地生成的振铃音与 183/SDP 协商的早期媒体。若预期有早期媒体，分别听取 Edge 和中继两侧的 RTP。软交换侧能听到而手机没有收到时，带上时间戳和流向与中继侧核对。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

先区分 180 后终端本地生成的振铃音与 183/SDP 协商的早期媒体。若预期有早期媒体，分别听取 Edge 和中继两侧的 RTP。软交换侧能听到而手机没有收到时，带上时间戳和流向与中继侧核对。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
