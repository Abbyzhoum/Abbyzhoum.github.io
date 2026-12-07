---
title: "拒接一次后分机再次振铃"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/endpoint/double-decline/
description: "原版本的软电话为避免咨询场景进入忙状态，拒接时使用 488。部分线路收到 488 后重新发起 INVITE，导致分机再次振铃。记录中升级至 3.2 后，拒接能按预期返回 486，咨询场景仍可使用。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 软电话与 WebRTC 终端
tags:
  - 软交换排错
  - 软电话
---

原版本的软电话为避免咨询场景进入忙状态，拒接时使用 488。部分线路收到 488 后重新发起 INVITE，导致分机再次振铃。记录中升级至 3.2 后，拒接能按预期返回 486，咨询场景仍可使用。

用抓包对照两次 INVITE 的 Call-ID、CSeq 和 Via branch，区分新的呼叫尝试与原事务重传。

[返回 软电话与 WebRTC 终端](/voip/troubleshooting/endpoint/)
