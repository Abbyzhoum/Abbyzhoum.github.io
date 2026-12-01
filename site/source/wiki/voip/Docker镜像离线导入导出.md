---
title: Docker 镜像离线导入导出
date: '2026-06-05 14:03:52'
permalink: voip/Docker镜像离线导入导出/
categories:
  - VoIP
tags:
  - Docker
  - docker
  - ops
updated: '2026-06-05 14:03:52'
collection: {profile: wiki, id: voip}
---

# Docker 镜像离线导入导出

## 1 导出镜像

在有网络的机器上：

```bash
docker save harbor:5000/wecloud/sbc-ui:1.22.2 > /tmp/sbc-ui.tar
```

## 2 传输到目标机器

```bash
scp /tmp/sbc-ui.tar user@<目标机器IP>:/tmp/
```

## 3 加载镜像

在目标机器上：

```bash
docker load < /tmp/sbc-ui.tar
```

加载完成后验证：

```bash
docker images | grep sbc-ui
```

## 4 清理

```bash
rm /tmp/sbc-ui.tar
```
