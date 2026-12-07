---
title: "录音回传失败：按 rsync 日志定位"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/recording/rsync-transfer-failed/
description: "逐条追踪同步任务与对应的 rsync 日志，核对目标目录是否可达、写入权限、剩余空间和传输退出码。原环境会重试，验证时同时确认重试任务最终成功且目标文件可读。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 录音与事件同步
tags:
  - 软交换排错
  - 录音
---

逐条追踪同步任务与对应的 rsync 日志，核对目标目录是否可达、写入权限、剩余空间和传输退出码。原环境会重试，验证时同时确认重试任务最终成功且目标文件可读。

[返回 录音与事件同步](/voip/troubleshooting/recording/)
