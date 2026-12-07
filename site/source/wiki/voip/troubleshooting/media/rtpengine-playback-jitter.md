---
title: "RTPEngine 放音打包间隔不均"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/rtpengine-playback-jitter/
description: "同一主机上，FreeSWITCH 直接播放正常，RTPEngine 播放时抓到超过 100 ms 的间隔，随后又出现约 9 ms 的间隔。对比实际发包间隔、SDP 打包周期和 CPU 调度情况。原案例将 RTPEngine 的 --audio-player 设为 play-med"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

同一主机上，FreeSWITCH 直接播放正常，RTPEngine 播放时抓到超过 100 ms 的间隔，随后又出现约 9 ms 的间隔。对比实际发包间隔、SDP 打包周期和 CPU 调度情况。原案例将 RTPEngine 的 `--audio-player` 设为 `play-media` 后恢复，使用前核对当前版本支持。

参考：[RTPEngine 守护进程手册](https://rtpengine.readthedocs.io/en/latest/rtpengine.html)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
