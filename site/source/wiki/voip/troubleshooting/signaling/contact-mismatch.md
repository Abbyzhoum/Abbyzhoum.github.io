---
title: "Contact 地址异常导致 BYE 不达"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/contact-mismatch/
description: "软电话所在主机使用 192.0.2.10，但 INVITE 的 Contact 宣告了该终端没有使用的 192.0.2.20。代理看到 Via 与报文源地址一致，脚本因此跳过了 fix_nated_contact。后续 BYE 使用了错误的远端目标，未能到达软电话。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

软电话所在主机使用 `192.0.2.10`，但 INVITE 的 Contact 宣告了该终端没有使用的 `192.0.2.20`。代理看到 Via 与报文源地址一致，脚本因此跳过了 `fix_nated_contact`。后续 BYE 使用了错误的远端目标，未能到达软电话。

按同一对话对比 INVITE 的 Contact、顶层 Via 和实际源地址，再追踪 BYE 的 Request-URI。该案例中重启软电话后 Contact 恢复正常，复测时应确认 BYE 也能到达。

![脱敏示意图：实际源地址和 Contact 不一致，BYE 发往错误地址](/voip/troubleshooting/figures/contact-mismatch.svg)

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
