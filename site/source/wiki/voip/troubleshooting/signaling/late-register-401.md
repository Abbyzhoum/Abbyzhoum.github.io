---
title: "Core 的 REGISTER 401 返回过晚"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/late-register-401/
description: "Edge 多次重传 REGISTER 后才收到 401。原案例中，Edge 已在等待期间判定 Core 不可用并清理了事务，因而没有继续发送携带认证的 REGISTER。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

Edge 多次重传 REGISTER 后才收到 401。原案例中，Edge 已在等待期间判定 Core 不可用并清理了事务，因而没有继续发送携带认证的 REGISTER。

用 Call-ID、CSeq 与 Via branch 对齐重传及最终响应，检查事务超时和 Core 处理延迟。

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
