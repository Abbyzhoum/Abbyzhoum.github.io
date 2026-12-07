---
title: "ACK 到达 SBC 后未转发"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/sbc-ack-not-forwarded/
description: "原案例发现开启拓扑隐藏后，脚本又追加了 Record-Route。先从 INVITE 的 2xx 取得 Contact 和 Record-Route，对照 ACK 的 Request-URI 和 Route，确认它命中了正确的对话内路由逻辑。修改后同时验证 ACK 和 BYE 的"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

原案例发现开启拓扑隐藏后，脚本又追加了 Record-Route。先从 INVITE 的 2xx 取得 Contact 和 Record-Route，对照 ACK 的 Request-URI 和 Route，确认它命中了正确的对话内路由逻辑。修改后同时验证 ACK 和 BYE 的转发。

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
