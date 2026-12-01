---
title: macOS安装FreeSWITCH
date: '2026-03-12 10:16:41'
permalink: voip/fs/macOS安装FreeSWITCH/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - FreeSWITCH
  - macOS
  - 环境搭建
cssclass: code-wrap
updated: '2026-03-12 10:16:41'
collection: {profile: wiki, id: voip}
---

# macOS 安装 FreeSWITCH

## 概述

在 macOS 上安装 FreeSWITCH 主要有两种方式：
1. **Homebrew 安装**（推荐，简单快速）
2. **源码编译安装**（适合需要自定义配置的场景）

---

## 🍺 Homebrew 安装

### 前置条件

安装 Homebrew（如果尚未安装）：

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### 安装依赖

```bash
# 更新 Homebrew
brew update

# 安装依赖库
brew install autoconf automake curl ffmpeg@5 jpeg ldns libpq \
  libsndfile libtiff libtool lua openssl opus pcre \
  pkg-config sofia-sip speex speex speexdsp sqlite yasm \
  signalwire/homebrew-signalwire/libks \
  signalwire/homebrew-signalwire/signalwire-c \
  signalwire/homebrew-signalwire/spandsp

# 链接 ffmpeg@5
brew link ffmpeg@5
```

### 安装 FreeSWITCH

```bash
# 安装 FreeSWITCH
brew install freeswitch

# 验证安装
freeswitch -version
```

---

## 📂 文件/目录路径

| 文件/目录 | 路径 |
|----------|------|
| FreeSWITCH 主程序 | `/opt/homebrew/bin/freeswitch` |
| 配置文件目录 | `/opt/homebrew/etc/freeswitch/` |
| 模块配置文件 | `/opt/homebrew/etc/freeswitch/autoload_configs/modules.conf.xml` |
| 日志文件 | `/opt/homebrew/var/log/freeswitch/` |
| 模块目录 | `/opt/homebrew/opt/freeswitch/lib/freeswitch/mod/` |

---

## ⚙️ 修改加载的配置模块

### 编辑模块配置文件

```bash
# 编辑模块配置
vim /opt/homebrew/etc/freeswitch/autoload_configs/modules.conf.xml
```

### 启用/禁用模块

```xml
<!--启用/禁用模块-->
<configuration name="modules.conf" description="Modules">
  <modules>
    <!-- 默认加载的模块 -->
    <load module="mod_sofia"/>      <!-- SIP 协议支持 -->
    <load module="mod_verto"/>      <!-- 启用 WebRTC -->
    <load module="mod_opus"/>       <!-- Opus 编解码 -->

    <!-- 禁用的模块 -->
    <noload module="mod_amr"/>      <!-- 禁用 AMR 编解码 -->
    <noload module="mod_celt"/>      <!-- 禁用 CELT 编解码 -->
  </modules>
</configuration>
```

### 重启或运行

```bash

# 重启
brew services restart freeswitch

# 启动 FreeSWITCH
freeswitch -nc

# 前台运行（调试用）
freeswitch -c

# 停止 FreeSWITCH
freeswitch -stop

# 进入 CLI
fs_cli
```

### 验证修改

```bash
# 进入 CLI
fs_cli

# 查看已加载模块
module_exists mod_<模块名>

# 重新加载配置
fs_cli -x "reloadxml"

# 查看所有变量
global_getvar

# 查看 FreeSWITCH 状态（默认监听 5060）
netstat -an | grep 5060

# 查看所有注册的分机信息
sofia status profile internal reg

module list        # 查看已加载模块
sofia status       # 检查 SIP 模块状态
verto status       # 检查 WebRTC 模块状态

```

---

## 🚨 常见问题

### 找不到配置文件

如果路径不同，通过以下命令查找：

```bash
# 查找 FreeSWITCH 安装路径
brew list freeswitch

# 查找配置文件
find /opt/homebrew -name "modules.conf.xml" 2>/dev/null
```

### 权限问题

如果修改配置后无法生效，尝试赋予权限：

```bash
# 修改配置文件所有者
sudo chown -R $(whoami) /opt/homebrew/etc/freeswitch/

# 修改日志目录权限
sudo chown -R $(whoami) /opt/homebrew/var/log/freeswitch/
```

### 模块依赖错误

如果启动报错（如缺少依赖），检查日志：

```bash
# 查看日志
tail -f /opt/homebrew/var/log/freeswitch/freeswitch.log

# 重新安装依赖
brew reinstall freeswitch
```

---

## 🗑️ 卸载 FreeSWITCH

```bash
# 卸载 FreeSWITCH
brew uninstall freeswitch

# 清理相关配置（可选）
rm -rf /opt/homebrew/etc/freeswitch/
rm -rf /opt/homebrew/var/log/freeswitch/
```

---

## 🔧 源码编译安装

### 克隆项目

```bash
# 克隆 FreeSWITCH 源码
git clone https://github.com/signalwire/freeswitch.git
cd freeswitch
```

### 配置编译选项

```bash
# Apple Silicon (M1/M2/M3) 配置
./configure \
  --build=arm64-apple-darwin24.2.0 \
  --prefix=/usr/local/freeswitch \
  --with-openssl=/opt/homebrew/opt/openssl@3 \
  --enable-shared \
  --disable-static \
  --with-arm-neon \
  --disable-nice
```

### 编译安装

```bash
# 编译并安装
sudo make install

# 安装音频文件
make sounds-install
make moh-install
```

### 创建软链接

```bash
# 创建 FreeSWITCH 软链接
sudo ln -sfn /usr/local/freeswitch/bin/freeswitch /usr/bin/freeswitch

# 创建 fs_cli 软链接
sudo ln -sf /usr/local/freeswitch/bin/fs_cli /usr/bin/fs_cli
```

### 设置权限

```bash
# 修改所有者为当前用户
sudo chown -R $(whoami) /usr/local/freeswitch/
```


## 📋 拓展命令

### 版本管理

```bash
# 升级到最新版本
make current

# 重新编译
make sure

# 安装示例配置文件
make samples
```

### 模块管理

```bash
# 编译指定模块
make mod_XXX

# 安装指定模块
make mod_xxx-install

# 在 fs_cli 中加载模块
load mod_xxx

# 提示 +OK 就表示加载完成
```

### 运行管理

```bash
# 重新加载 XML 配置
fs_cli -x "reloadxml"

# 查看 FreeSWITCH 状态
netstat -an | grep 5060

# 查看所有注册的分机信息
sofia status profile internal reg

# 查看所有变量
global_getvar
```

---

## 🔗 相关文档

- [fs_cli 命令行](voip/fs/fs-cli命令行/)
- [FreeSWITCH 模块架构](voip/fs/FreeSWITCH模块架构/)
- [Dialplan 拨号计划](voip/fs/dialplan/)
- [故障排查](./故障排查/)
