---
title: "接通后 SBC 要等数分钟才收到反向 RTP"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/sbc-one-way-rtp-delay/
description: "原案例中 SBC 立即向 Edge 发送 RTP，但过 1–3 分钟才收到回流。sngrep 中 SDP 已被改写；Wireshark 显示部分 SIP 报文很长，录音播放也有杂音。单独增加带宽没有消除问题。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

原案例中 SBC 立即向 Edge 发送 RTP，但过 1–3 分钟才收到回流。sngrep 中 SDP 已被改写；Wireshark 显示部分 SIP 报文很长，录音播放也有杂音。单独增加带宽没有消除问题。

把 SIP 报文大小、各跳的 RTP 起始时间、丢包与到达间隔放在同一时间线上。分别确认信令经过的链路和媒体路径，验证长报文、MTU 和丢包之间是否有因果关系。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
