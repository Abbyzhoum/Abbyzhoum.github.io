---
title: "WebRTC 呼叫返回 500 Server error occurred (7/TM)"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/signaling/wss-500-tm/
description: "原例中 NGINX 与 Edge 走 WSS，注册后由 Edge 向该方向发起呼叫时出现 500。检查 WebSocket 握手、反向代理连接是否仍在、SIP 出站传输协议和已注册 Contact 的可达性，并从 TM 日志确认是发送失败、事务建立失败还是后续超时。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - SIP 信令与路由
tags:
  - 软交换排错
  - SIP
---

原例中 NGINX 与 Edge 走 WSS，注册后由 Edge 向该方向发起呼叫时出现 500。检查 WebSocket 握手、反向代理连接是否仍在、SIP 出站传输协议和已注册 Contact 的可达性，并从 TM 日志确认是发送失败、事务建立失败还是后续超时。

参考：[RFC 3261 · SIP](https://datatracker.ietf.org/doc/html/rfc3261)。

[返回 SIP 信令与路由](/voip/troubleshooting/signaling/)
