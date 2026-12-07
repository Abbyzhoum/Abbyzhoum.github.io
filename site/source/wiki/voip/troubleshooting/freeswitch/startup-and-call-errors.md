---
title: "FreeSWITCH 常见日志：PMP、403、编解码不兼容"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/freeswitch/startup-and-call-errors/
description: "FreeSWITCH 常见日志：PMP、403、编解码不兼容的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - FreeSWITCH 与呼叫控制
tags:
  - 软交换排错
  - FreeSWITCH
---

| 现象 | 优先检查 |
| --- | --- |
| `Error checking for PMP` | 网关的 NAT-PMP 能力。确认部署无需自动 NAT 探测时，再评估 `-nonat`。 |
| FreeSWITCH 返回 403 | SIP profile 及来源 ACL。确认信令实际源地址后，按授权范围调整允许项，再重新加载 ACL。 |
| `INCOMPATIBLE_DESTINATION` | 对比两端 SDP 的音频负载类型和 codec 配置。 |

参考：[FreeSWITCH · 拨号计划](https://developer.signalwire.com/freeswitch/dialplan/)。

[返回 FreeSWITCH 与呼叫控制](/voip/troubleshooting/freeswitch/)
