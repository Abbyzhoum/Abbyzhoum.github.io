---
title: "FreeSWITCH 启动后未被 CMS 发现"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/fs-discovery/
description: "FreeSWITCH 启动后未被 CMS 发现的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

1. 检查配置服务是否已将 FreeSWITCH 实例写入实例表和负载均衡表。
2. 如果实例未登记，查看配置服务与数据库的连接。若记录曾登记又消失，在 FreeSWITCH 上对照配置服务的 OPTIONS 和回复送达情况。
3. 原案例对 Sofia internal profile 的配置项 `NDLB-force-rport` 做了调整。先核对当前版本支持情况，再检查修改前后的响应地址和端口。
4. 如果数据库记录完整但 CMS 状态不一致，核对 Redis 中该实例对应的记录及过期时间。清理前保存相关键的值，限制在确认失效的实例范围内。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
