---
title: opensips.cfg 配置文件查看
date: '2026-07-15 17:23:51'
permalink: voip/project/知识小结/opensips-cfg-配置文件查看/
categories:
  - VoIP
  - JSBC
tags:
  - SIP
  - OpenSIPS
  - 环境搭建
updated: '2026-07-15 17:23:51'
collection: {profile: wiki, id: voip}
---

# jsbc 中 opensips.cfg 配置文件查看

## 概述

jsbc 基于 OpenSIPS 构建，opensips.cfg 是 OpenSIPS 的主配置文件（路由、模块、参数等全部在此定义）。jsbc 中的 opensips.cfg **不是手写的，而是动态生成的**，查看时要区分「运行机器」和「源码」两个场景，路径不要用混。

## 配置文件生成机制

```
┌─────────────────┐                       ┌─────────────────┐
│  opensips.m4    │   m4 + 数据库信息      │  opensips.cfg    │
│  (配置模板)     │ ────────────────────> │  (实际生效配置)  │
└─────────────────┘                       └─────────────────┘
```

- **opensips.m4**：配置模板，jsbc 源码中维护，包含宏定义和占位符
- **opensips.cfg**：启动时由 m4 处理模板并结合数据库信息（node_address 表等）生成
- 生成命令：`m4 opensips.m4 > opensips.cfg`
- 日志特征：`build opensips.cfg from /usr/local/etc/opensips/opensips.m4`

> 正因为 cfg 是动态生成的，源码里能直接看的是 **opensips.m4 模板**；要看到带真实数据的 opensips.cfg，去运行机器上看。

## 路径区分

### 1. core / edge 节点机器 → 直接看机器上的 `/usr/local/etc/opensips`

core、edge 节点上查看 opensips.cfg，**直接在机器（宿主机）上的** `/usr/local/etc/opensips` 下，无需进入容器：

| 文件 | 路径 | 说明 |
|------|------|------|
| opensips.cfg | `/usr/local/etc/opensips/opensips.cfg` | 实际生效的配置（动态生成） |
| opensips.m4 | `/usr/local/etc/opensips/opensips.m4` | 配置模板 |

```bash
cat /usr/local/etc/opensips/opensips.cfg
```

> 补充：jsbc **容器内**的配置路径同样是 `/usr/local/etc/opensips`，若要查看容器内的配置，进容器后路径一致。

### 2. jsbc 源码 → 机器上的 jsbc 源码地址（如 `/opt/jsbc`）

从源码层面查看配置模板，到机器上的 **jsbc 源码地址**（部署时下载解压的 `j-sbc-xxx`，如放在 `/opt/jsbc`）下，**不在** `/usr/local/etc/opensips`：

```bash
cd /opt/jsbc   # 解压后的 j-sbc-xxx 源码目录
find . -name "opensips.m4" -o -name "opensips.cfg"
```

## 常用运维命令

在 core / edge 机器上直接执行：

```bash
cd /usr/local/etc/opensips/

m4 opensips.m4 > opensips.cfg               # 重新生成配置（修改 m4 或数据库后）
opensips -c                                 # 检查配置语法
sed -n '395,405p' opensips.cfg              # 查看报错行附近内容（以 line 400 为例）
grep -n "set_advertised_port" opensips.cfg  # 搜索某个函数调用
grep -A 5 "set_advertised_port" opensips.m4 # 检查 m4 模板中的定义
```

## 常见坑

- **动态生成依赖数据库**：opensips.cfg 生成时要从 node_address 表取 Edge/Core 节点信息，取不到就会出现参数为空（如 `set_advertised_port()`），导致语法错误、启动失败。典型案例见下方相关文档。
- **改错文件**：opensips.cfg 是动态生成的产物，重新生成会被覆盖。需要调整配置应改 opensips.m4 模板，或调整数据库 / 环境变量。
- **路径用混**：core/edge 机器看运行配置用 `/usr/local/etc/opensips`，看源码模板去 `/opt/jsbc`，两者不要搞反。

## 相关文档

- [jsbc 部署](voip/project/jsbc/jsbc-部署/) — jsbc 整体部署流程
- [配置文件语法错误-set_advertised_port参数为空](voip/opensips/故障排查/配置文件语法错误-set-advertised-port参数为空/) — opensips.cfg 动态生成失败的典型案例
