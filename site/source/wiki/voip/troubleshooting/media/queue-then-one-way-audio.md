---
title: "排队后接通，客户起初听不到坐席"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/queue-then-one-way-audio/
description: "原案例中，排队多久，接通后就有约同样长的单向静音。比较排队媒体和坐席讲话在切换处的 SSRC、时间戳、序号和到达间隔。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

原案例中，排队多久，接通后就有约同样长的单向静音。比较排队媒体和坐席讲话在切换处的 SSRC、时间戳、序号和到达间隔。

该环境只在 FreeSWITCH 一处配置 `rtp-rewrite-timestamps` 后恢复；SBC 同时重写时反而出现无声。逐组件观察重写前后的数据，验证排队后接通及直接接通的两类通话。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
