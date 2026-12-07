---
title: "CMS 找不到 FreeSWITCH 实例"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/cms-missing-instance/
description: "先对照 FreeSWITCH 实际监听地址与负载均衡表中的登记地址，再查看 Redis 中 CMS 的实例列表及其 active 状态。原案例中，数据库存在实例登记，但 CMS 的 active 列表缺少相应地址。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

先对照 FreeSWITCH 实际监听地址与负载均衡表中的登记地址，再查看 Redis 中 CMS 的实例列表及其 active 状态。原案例中，数据库存在实例登记，但 CMS 的 active 列表缺少相应地址。

若缺的是数据库记录，继续查实例发现和健康探测。若数据库已有记录，按实例核对 Redis 状态和过期时间。

延伸阅读：[FreeSWITCH 启动后未被 CMS 发现](/voip/troubleshooting/freeswitch/fs-discovery/)。

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
