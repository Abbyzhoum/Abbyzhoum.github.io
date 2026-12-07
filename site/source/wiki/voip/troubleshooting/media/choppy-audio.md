---
title: "语音卡顿：对比丢包、抖动与媒体节点负载"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/choppy-audio/
description: "用 Wireshark 的 Telephony → RTP → RTP Streams 选中两个方向，查看序号缺失、乱序、到达间隔和 jitter。如果抓到的是 UDP，可按已知媒体流解码为 RTP。结合两跳抓包判断丢包出现在哪一段，并对照 RTPProxy/RTPEngine "
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

用 Wireshark 的 Telephony → RTP → RTP Streams 选中两个方向，查看序号缺失、乱序、到达间隔和 jitter。如果抓到的是 UDP，可按已知媒体流解码为 RTP。结合两跳抓包判断丢包出现在哪一段，并对照 RTPProxy/RTPEngine 的 CPU、网卡丢包和队列。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
