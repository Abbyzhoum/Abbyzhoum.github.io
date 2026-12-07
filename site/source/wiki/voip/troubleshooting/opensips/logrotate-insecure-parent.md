---
title: "OpenSIPS 日志因父目录权限无法轮转"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/opensips/logrotate-insecure-parent/
description: "logrotate 报 parent directory has insecure permissions。原案例中日志父目录为 0777，轮转配置未指明运行用户和组。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - OpenSIPS 运行与日志
tags:
  - 软交换排错
  - OpenSIPS
---

logrotate 报 `parent directory has insecure permissions`。原案例中日志父目录为 0777，轮转配置未指明运行用户和组。

缩小目录写权限，或在轮转规则中用 `su` 指定实际负责写入和轮转的用户组。用 `logrotate -d` 检查匹配及权限，再验证轮转后的日志仍能写入。

参考：[OpenSIPS · 模块文档](https://opensips.org/docs/modules/)。

[返回 OpenSIPS 运行与日志](/voip/troubleshooting/opensips/)
