---
title: "rtpredirect 找不到下一跳 MAC 地址"
date: '2024-11-06 15:17:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/rtpredirect-mac-lookup/
description: "先确认接口、VLAN 和下一跳路由，再查看邻居表及 ARP 请求有没有返回。原环境还需要核对该目标是否已加入媒体转发系统的允许列表，以及相关网络策略是否放行。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

先确认接口、VLAN 和下一跳路由，再查看邻居表及 ARP 请求有没有返回。原环境还需要核对该目标是否已加入媒体转发系统的允许列表，以及相关网络策略是否放行。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
