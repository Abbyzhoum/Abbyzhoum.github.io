---
title: "IVR 正常，转坐席后语音卡顿且延迟"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/ptime-after-ivr/
description: "在媒体网关同时抓入向与出向 RTP。原例中网关入向声音正常，出向声音在 IVR 切到坐席时开始卡顿。比较切换前后的 SDP a=ptime、RTP 时间戳增量和到达间隔，原记录发现打包周期发生变化。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

在媒体网关同时抓入向与出向 RTP。原例中网关入向声音正常，出向声音在 IVR 切到坐席时开始卡顿。比较切换前后的 SDP `a=ptime`、RTP 时间戳增量和到达间隔，原记录发现打包周期发生变化。

启用该网关的 ptime 自适应后复测，看 IVR 到通话切换处的语音是否连续。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
