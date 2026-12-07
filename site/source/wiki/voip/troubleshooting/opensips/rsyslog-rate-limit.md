---
title: "rsyslog 限流导致 OpenSIPS 日志丢失"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/opensips/rsyslog-rate-limit/
description: "看到 imuxsock begins to drop messages ... due to rate-limiting 后，核对应用日志级别和 rsyslog 输入速率。原案例中长期打开 debug，降回 info 后恢复正常日志。针对单次故障启用 debug 时，缩短采集窗口"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - OpenSIPS 运行与日志
tags:
  - 软交换排错
  - OpenSIPS
---

看到 `imuxsock begins to drop messages ... due to rate-limiting` 后，核对应用日志级别和 rsyslog 输入速率。原案例中长期打开 debug，降回 info 后恢复正常日志。针对单次故障启用 debug 时，缩短采集窗口并限制日志范围。

参考：[OpenSIPS · 模块文档](https://opensips.org/docs/modules/)。

[返回 OpenSIPS 运行与日志](/voip/troubleshooting/opensips/)
