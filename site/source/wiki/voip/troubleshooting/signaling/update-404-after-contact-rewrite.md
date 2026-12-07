---
title: "UPDATE 成功一次后再次发送却收到 404"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/update-404-after-contact-rewrite/
description: "初始 INVITE 建立对话时，Contact 指向 UAS，Record-Route 列出代理。首个 UPDATE 成功；随后 OpenSIPS 路由脚本对不含 Record-Route 的 200 OK 误执行 fix_nated_contact，把 Contact 改成代理"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

初始 INVITE 建立对话时，Contact 指向 UAS，Record-Route 列出代理。首个 UPDATE 成功；随后 OpenSIPS 路由脚本对不含 Record-Route 的 200 OK 误执行 `fix_nated_contact`，把 Contact 改成代理地址。下一个 UPDATE 因远端目标变更发错位置，代理返回 404。

在应用 Contact 改写前区分初始事务与对话内事务。核对两次 UPDATE 的 Request-URI、Route 和应答 Contact。UPDATE 是目标刷新请求，可以更新远端目标，但对话路由集沿用建立时的值。

![脱敏时序示意：首个 UPDATE 经过代理，第二个因错误 Contact 留在代理](/voip/troubleshooting/figures/update-404.svg)

参考：[RFC 3261 §12 对话处理](https://datatracker.ietf.org/doc/html/rfc3261#section-12)、[RFC 3311 §5 UPDATE 处理](https://www.rfc-editor.org/rfc/rfc3311.html#section-5)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
