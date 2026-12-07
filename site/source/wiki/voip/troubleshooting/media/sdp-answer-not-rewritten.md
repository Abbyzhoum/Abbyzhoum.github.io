---
title: "200 OK 的 SDP 没有被媒体代理改写"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/sdp-answer-not-rewritten/
description: "原例的 NOTIFY 失败处理触发了媒体会话删除，随后 200 OK 到达时已找不到原来的媒体会话。对齐 NOTIFY、删除指令、最终响应及 RTP 会话建立日志。在本例的软电话启用自动应答后没有触发同一路径，媒体恢复。脚本侧应核对删除动作绑定的对话和条件。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

原例的 NOTIFY 失败处理触发了媒体会话删除，随后 200 OK 到达时已找不到原来的媒体会话。对齐 NOTIFY、删除指令、最终响应及 RTP 会话建立日志。在本例的软电话启用自动应答后没有触发同一路径，媒体恢复。脚本侧应核对删除动作绑定的对话和条件。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
