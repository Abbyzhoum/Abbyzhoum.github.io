---
title: "Kubernetes 删除容器失败时查看 Pod 事件"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/container-delete-failed/
description: "原始记录的 Pod 事件显示 kubelet 正在停止容器（Killing / Stopping container）。先用 kubectl describe pod -n example pod-name 查看当前条件及事件，记录删除时间、事件原因、所在节点和上一轮容器状态。若"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

原始记录的 Pod 事件显示 kubelet 正在停止容器（`Killing` / `Stopping container`）。先用 `kubectl describe pod -n example pod-name` 查看当前条件及事件，记录删除时间、事件原因、所在节点和上一轮容器状态。若 Pod 长时间停留在终止阶段，再检查 finalizer、卷卸载和容器运行时日志。依据当前环境的证据确定下一步。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
