---
title: "RTP 时间戳跳变与 SSRC 合并"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/rtp-timestamp-and-ssrc/
description: "RTP 常用 UDP 承载实时媒体。RTP 基本头至少 12 字节，主要字段如下。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

RTP 常用 UDP 承载实时媒体。RTP 基本头至少 12 字节，主要字段如下。

| 字段 | 位数 | 含义 |
| --- | ---: | --- |
| V / P / X / CC | 2 / 1 / 1 / 4 | 版本、填充、扩展、CSRC 个数 |
| M / PT | 1 / 7 | 由 profile 规定的标记和负载类型 |
| Sequence number | 16 | 每发送一个 RTP 包递增一次，用于检查丢包与乱序 |
| Timestamp | 32 | 媒体采样时钟位置，初始值通常随机 |
| SSRC | 32 | 同步源标识 |
| CSRC | 每项 32，最多 15 项 | 由混音器列出参与贡献的源 |

对于 8 kHz 的 G.711 流，20 ms 语音有 160 个样本。无扩展、无 CSRC 和填充时，一个常见包的 RTP 头为 12 字节，语音负载为 160 字节，UDP 负载合计 172 字节。下一个连续包的时间戳通常增加 160。包长和步长要根据协商的媒体格式、打包周期及采样时钟解释。DTX、流切换和 32 位回绕都会改变观测结果。

原案例中，SBC 将两段不同的 SSRC 映射为同一个值，却沿用了各自的时间戳基准。接收端看到同一 SSRC 的时间戳突然跳变，部分终端随后无法播放。对照 SBC 两侧分别记录 seq、timestamp、SSRC 和 payload type，并核查 FreeSWITCH 版本及 `rtp_rewrite_timestamps` 在该媒体路径上的作用范围。

![脱敏示意图：两个入站同步源合并成一个出站 SSRC 时出现时间戳跳变](/voip/troubleshooting/figures/rtp-timestamp-and-ssrc.svg)

参考：[RFC 3550 §5.1 RTP 固定头字段](https://www.rfc-editor.org/rfc/rfc3550.html#section-5.1)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
