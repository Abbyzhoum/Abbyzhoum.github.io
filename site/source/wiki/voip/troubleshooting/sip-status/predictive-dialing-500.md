---
title: "预测外呼无人接听后收到 500"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/sip-status/predictive-dialing-500/
description: "原运营商线路曾把未接听后的失败表现为 500。排查时检查振铃到失败的时间、是否有 180/183、是否由某一端发出了 CANCEL，以及中继的映射规则。用正常接听和超时未接听各做一次对照。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 响应与中继
tags:
  - 软交换排错
  - SIP
---

原运营商线路曾把未接听后的失败表现为 500。排查时检查振铃到失败的时间、是否有 180/183、是否由某一端发出了 CANCEL，以及中继的映射规则。用正常接听和超时未接听各做一次对照。

参考：[RFC 3261 §21 · SIP 响应码](https://datatracker.ietf.org/doc/html/rfc3261#section-21)。

[返回 SIP 响应与中继](/voip/troubleshooting/sip-status/)
