---
title: "407 一直重试：定位是 Core 还是 FreeSWITCH 返回"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/sip-status/downstream-407/
description: "Edge 侧抓包只能确认看见了 407。原案例搜索 Core 日志后发现它已将认证通过的 INVITE 转给 FreeSWITCH，后者发回了新的 407。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 响应与中继
tags:
  - 软交换排错
  - SIP
---

Edge 侧抓包只能确认看见了 407。原案例搜索 Core 日志后发现它已将认证通过的 INVITE 转给 FreeSWITCH，后者发回了新的 407。

在 Core 两侧按 Call-ID、CSeq 和 Via branch 对齐每次认证挑战和后续请求。若设计中 FreeSWITCH 对 Core 使用地址信任，核对实际源地址和授权范围，确认是否命中对应 ACL。该案例调整授权来源后恢复。

![脱敏示意图：Core 认证通过后，FreeSWITCH 在下游返回 407](/voip/troubleshooting/figures/downstream-407.svg)

参考：[RFC 3261 §21 · SIP 响应码](https://datatracker.ietf.org/doc/html/rfc3261#section-21)。

[返回 SIP 响应与中继](/voip/troubleshooting/sip-status/)
