---
title: "RTPEngine 启动时报 m4 执行命令被拒绝"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/rtpengine-m4-operation-not-permitted/
description: "RTPEngine 启动时报 m4 执行命令被拒绝的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

```text
m4:/etc/rsyslog.m4:5: cannot run command: Operation not permitted
```

对比能启动和不能启动的主机 Docker Engine、containerd、runc 及安全配置。原记录在升级容器运行时后恢复，旧截图记录的 Docker Engine 版本为 20.10.24。部署时选用当前受支持且通过兼容性验证的版本。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
