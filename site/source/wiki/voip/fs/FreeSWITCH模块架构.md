---
title: FreeSWITCH模块架构
date: '2026-03-11 17:06:06'
permalink: voip/fs/FreeSWITCH模块架构/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - FreeSWITCH
updated: '2026-03-11 17:06:06'
collection: {profile: wiki, id: voip}
---

# FreeSWITCH 模块架构

## 概述

FreeSWITCH 采用模块化架构，核心与各模块之间通过公共 API 和事件系统进行通信。

**模块存储位置**: `/usr/local/freeswitch/mod/`

---

## 🏗️ 架构通信机制

### FreeSWITCH 核心架构图

![FreeSWITCH 核心架构](/voip/images/freeswitch-struct.png)

> **架构分层说明**
> - **Core (核心层)**: FreeSWITCH 的核心引擎，负责状态机管理、呼叫路由等核心功能
> - **API (接口层)**: FSAPI 提供命令行和编程接口，核心与模块通过 Public API 通信
> - **Event (事件层)**: 事件系统，模块间通过事件进行异步通信和解耦
> - **Modules (模块层)**: 各种功能模块，如 SIP、MRCP、Dialplan、Codec 等

### 架构通信示意

### 核心与模块通信

```
┌─────────────────┐
│     Core        │
│   (核心)         │
└────────┬────────┘
         │ Public API
         ↓
┌─────────────────┐
│     Modules     │
│    (各种模块)    │
└─────────────────┘
```

**通信方式**: Public API

### 模块间通信

```
┌──────────┐      ┌──────────┐
│  Module  │ ───→ │  Module  │
│    A     │ Event│    B     │
└──────────┘      └──────────┘
```

**通信方式**: Event System

---

## 📦 常用模块

### 核心模块

| 模块 | 说明 |
|------|------|
| **core** | 核心模块，提供基础功能 |
| **event_socket** | 事件 Socket，用于事件消费和外部控制 |
| **fsapi** | API 接口，提供命令行和编程接口 |

### 通信模块

| 模块 | 说明 |
|------|------|
| **sofia** (sip_profiles) | SIP 协议栈，处理 SIP 通信 |
| **mrcp_profiles** | MRCP 协议，媒体资源控制协议 |

### 拨号计划模块

| 模块 | 说明 |
|------|------|
| **dialplan** | 拨号计划，控制呼叫路由 |
| **chatplan** | 聊天计划，控制消息路由 |

### 媒体处理模块

| 模块 | 说明 |
|------|------|
| **codec** | 音视频编码/解码 |
| **say** | 语音报时、数字朗读（分词） |
| **format** | 媒体格式转换 |
| **flite** | TTS（文本转语音） |

### 应用模块

| 模块 | 说明 |
|------|------|
| **applications** | 各种应用功能（录音、播放、桥接等） |
| **db** | 数据库操作 |
| **timer** | 定时器功能 |
| **log** | 日志系统 |
| **lua/perl/python** | 嵌入式语言支持 |

---

## 🔧 模块加载方式

### 检查模块是否存在

```bash
# 检查模块文件是否存在
ls -la /usr/local/freeswitch/mod/mod_<模块名>.so
```

### 常用模块加载（已编译）

```bash
# 进入 fs_cli
fs_cli

# 加载模块
load mod_<模块名>

# 卸载模块
unload mod_<模块名>

# 重载模块
reload mod_<模块名>
```

### 新模块编译安装

```bash
# 进入源码目录
cd /path/to/freeswitch/source

# 编译并安装指定模块
make mod_<模块名>-install

# 清理后重新安装（如果安装失败）
make clean
sudo make mod_<模块名>-install
```

### 安装验证

```bash
# 检查模块是否成功安装
ls -la /usr/local/freeswitch/mod/mod_<模块名>.so

# 如果文件不存在，说明安装失败
# 需要执行 make clean 后重新安装
```

---

## 🚨 故障排查

### 模块安装失败

**现象**: 执行 `make mod_<name>-install` 后，在 `/usr/local/freeswitch/mod/` 下找不到对应的 `.so` 文件。

### 编译输出示例

```bash
$ make mod_say_en-install
mkdir -p '/usr/local/freeswitch/lib'
/bin/sh /Users/zhoumeng62/saas/freeswitch/libtool   --mode=install /usr/bin/install -c   libfreeswitch.la '/usr/local/freeswitch/lib'
libtool: install: /usr/bin/install -c .libs/libfreeswitch.1.dylib /usr/local/freeswitch/lib/libfreeswitch.1.dylib
libtool: install: (cd /usr/local/freeswitch/lib && { ln -s -f libfreeswitch.1.dylib libfreeswitch.dylib || { rm -f libfreeswitch.dylib && ln -s libfreeswitch.1.dylib libfreeswitch.dylib; }; })
libtool: install: /usr/bin/install -c .libs/libfreeswitch.lai /usr/local/freeswitch/lib/libfreeswitch.la
```

### 模块加载失败

**检查步骤**:

1. 确认模块文件存在
2. 查看 FreeSWITCH 日志

```bash
# 查看日志
tail -f /usr/local/freeswitch/log/freeswitch.log
```

### 解决方案

```bash
# 清理编译缓存
make clean

# 重新安装
sudo make mod_<name>-install
```

---

## 📚 其他模块说明

### mod_flite

**功能**: TTS（Text To Speech），文本转语音

**使用场景**:
- 语音播报
- 语音菜单
- 语音通知

**示例**:

```xml
<action application="speak" data="flite|你好，欢迎使用 FreeSWITCH"/>
```

### mod_say_*

**功能**: 针对不同语言的语音报时和数字朗读

**常用语言模块**:
- `mod_say_zh` - 中文
- `mod_say_en` - 英文
- `mod_say_es` - 西班牙语

---

## 📝 配置文件位置

| 配置类型 | 路径 |
|---------|------|
| 模块配置 | `/usr/local/freeswitch/conf/autoload_configs/` |
| 拨号计划 | `/usr/local/freeswitch/conf/dialplan/` |
| SIP 配置 | `/usr/local/freeswitch/conf/sip_profiles/` |
| MRCP 配置 | `/usr/local/freeswitch/conf/mrcp_profiles/` |

---

## 🔗 相关文档

- [fs_cli 命令行](voip/fs/fs-cli命令行/)
- [Dialplan 拨号计划](voip/fs/dialplan/)
- [say 放音报错](voip/fs/say-放音报错：Can-t-find-language-zh/)
- [故障排查](./故障排查/)
