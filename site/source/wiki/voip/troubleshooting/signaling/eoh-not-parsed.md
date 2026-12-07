---
title: "SIP 消息报 EoH not parsed"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/eoh-not-parsed/
description: "EoH 指头部结束位置。对照原始 SIP 字节，确认头部各行使用 CRLF，消息头和正文之间有 CRLF 空行。再检查 Content-Length 是否等于正文字节数，并按传输协议检查接收端是否拿到了完整消息。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

EoH 指头部结束位置。对照原始 SIP 字节，确认头部各行使用 CRLF，消息头和正文之间有 CRLF 空行。再检查 Content-Length 是否等于正文字节数，并按传输协议检查接收端是否拿到了完整消息。

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
