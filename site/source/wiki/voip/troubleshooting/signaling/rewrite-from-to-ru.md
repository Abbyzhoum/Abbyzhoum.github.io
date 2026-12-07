---
title: "From、To 或 Request-URI 改写未生效"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/rewrite-from-to-ru/
description: "原记录的线索是上游的 displayOrigin=null。先核对它实际生成的 From 和业务参数，再分别查看请求头 From、To，以及请求行的 Request-URI。OpenSIPS 中 $ru 是请求 URI，$rU 是其用户部分；三处字段应按各自的修改逻辑逐跳对照。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

原记录的线索是上游的 `displayOrigin=null`。先核对它实际生成的 From 和业务参数，再分别查看请求头 From、To，以及请求行的 Request-URI。OpenSIPS 中 `$ru` 是请求 URI，`$rU` 是其用户部分；三处字段应按各自的修改逻辑逐跳对照。

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
