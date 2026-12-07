---
title: "WebRTC 通话正常，录音在静音段卡顿"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/recording/webrtc-comfort-noise-recording/
description: "原版本组合出现舒适噪声（CN）或静音阶段的录音时间轴压缩。先在 SDP 中确认 CN 是否协商（例如静态 PT 13），再把录音中的缺口与媒体时间戳对齐。不同 codec 的 CN 负载大小和发送节奏不同。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 录音与事件同步
tags:
  - 软交换排错
  - 录音
---

原版本组合出现舒适噪声（CN）或静音阶段的录音时间轴压缩。先在 SDP 中确认 CN 是否协商（例如静态 PT 13），再把录音中的缺口与媒体时间戳对齐。不同 codec 的 CN 负载大小和发送节奏不同。

原案例的处理选项包括修复录音补静音、在适用的拨号计划中设置 `bridge_generate_comfort_noise`，或通过 Sofia profile 的 `suppress-cng` 禁用该路径的 CN。逐项验证两腿媒体和录音的完整时长。

参考：[RFC 3389 · RTP 舒适噪声](https://www.rfc-editor.org/rfc/rfc3389)。

[返回 录音与事件同步](/voip/troubleshooting/recording/)
