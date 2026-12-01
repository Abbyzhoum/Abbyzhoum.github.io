---
title: sngrep-可视化抓包工具
date: '2026-07-27 16:18:07'
permalink: voip/工具类/sngrep-可视化抓包工具/
categories:
  - VoIP
  - 工具
tags:
  - sngrep
updated: '2026-07-27 16:18:07'
collection: {profile: wiki, id: voip}
---


## 简介

sngrep 是一个基于 ncurses 的 SIP 消息可视化工具，用于实时抓取和分析 SIP 流量。

![sngrep 界面](/voip/images/nlark-1ea35776e6.png)

> <span style="color: red; font-weight: bold;">⚠️ 重要：sngrep 长时间抓包会导致内存堆积！</span>
>
> sngrep 会把抓到的对话缓存在内存中，运行越久内存占用越高。因此 **sngrep 只适合短时间的分析抓包**（几分钟到几十分钟）。
>
> 需要**长时间抓包**（数小时或全天）时，请改用 **tcpdump** 写入 pcap 文件，再用 sngrep 离线读取分析：
>
> ```bash
> # 用 tcpdump 长时间抓包写文件（按 100MB 滚动、最多留 10 个）
> tcpdump -i any 'port 5060' -w sip.pcap -C 100 -W 10
> # 再用 sngrep 离线分析
> sngrep -I sip.pcap
> ```

## 安装

### CentOS/RHEL

```bash
yum install sngrep
```

### CentOS 7 离线安装

使用 RPM 包离线安装（适用于无法联网的环境）：

```bash
rpm -ivh sngrep-1.4.5-1.el7.centos.x86_64.rpm
```

> RPM 安装包可从 [sngrep RPM 下载](https://github.com/irontec/sngrep/releases) 获取对应版本。

### Ubuntu/Debian

```bash
apt-get install sngrep
```

### macOS

```bash
brew install sngrep
```

## 命令式抓包

### 基本用法

```bash
# 启动 sngrep（抓取所有 SIP 流量）
sngrep

# 仅显示呼叫
sngrep -c

# 仅显示 SDP 语音流呼叫
sngrep -cr
```

### 指定号码抓包

```bash
# 抓取特定号码的呼叫
sngrep -cr -N "15711112222"

# 抓取并保存到文件
sngrep -cr -N -O 157-1.pcap "15711112222"
```

### 从 pcap 文件提取指定号码的通话

从已保存的 pcap 抓包文件中，按号码过滤并导出对应的 SIP 信令，便于离线定位某一通电话的问题：

```bash
sngrep -rI test.pcap 13900000005 -N -O 138.sip
```

参数说明：

| 参数 | 含义 |
|------|------|
| `-r` | 抓取 RTP 数据包（提取时一并包含 RTP 媒体流） |
| `-I test.pcap` | 从 test.pcap 文件读取数据（而非实时抓包） |
| `13900000005` | 匹配表达式，筛选包含该号码的 SIP 对话 |
| `-N` | 不显示交互界面，处理完直接退出（适合脚本化） |
| `-O 138.sip` | 将匹配的对话导出到 138.sip 文件 |

> 典型场景：线上抓了一个完整时段的 `test.pcap`，想单独把某个号码（如投诉号码 `13900000005`）的通话信令抽出来分析。导出后可用 `sngrep -I 138.sip` 或 Wireshark 打开查看。

### 指定分机号抓包

```bash
# 直接抓取指定分机号的所有信令（SIP URI 格式：分机号@域名）
sngrep 分机号@域名

# 示例：抓取分机号 1001 在 example.com 域的所有 SIP 信令
sngrep 1001@example.com

# 抓取并保存到 pcap 文件
sngrep -O 1001.pcap 1001@example.com
```

> 该命令通过 SIP URI (`user@domain`) 格式匹配，直接抓取该分机号相关的所有 SIP 信令，包括注册（REGISTER）、呼叫（INVITE）、消息（MESSAGE）等各类 SIP 消息。

| 匹配格式 | 说明 |
|---------|------|
| `分机号@域名` | 完整匹配指定分机号在对应域的信令，例如 `1001@example.com` |
| `分机号@` | 仅匹配分机号，不限定域名 |
| `@域名` | 匹配指定域下所有分机号的信令 |

### 常用参数

| 参数 | 说明 |
|-----|------|
| `-c` | 仅显示呼叫 (INVITE 开始的对话) |
| `-r` | 抓取 RTP 数据包 |
| `-N` | 不显示界面，仅抓包 |
| `-O <文件>` | 保存抓包到 pcap 文件 |
| `-I <文件>` | 从 pcap 文件读取数据 |
| `-d <设备>` | 指定抓包设备 |

### sngrep -h 完整帮助

```bash
sngrep -h
```

```
Usage: sngrep [-hVcivNqrD] [-IO pcap_dump] [-d dev] [-l limit] [-B buffer] [-k keyfile] [<match expression>] [<bpf filter>]

    -h --help                显示帮助信息
    -V --version             版本信息
    -d --device              指定抓包设备
    -I --input               从 pcap 文件读取数据
    -O --output              保存抓包到 pcap 文件
    -B --buffer              设置 pcap 缓冲区大小（MB，默认：2）
    -c --calls               仅显示 INVITE 开始的对话
    -r --rtp                 抓取 RTP 数据包
    -l --limit               设置抓包限制为 N 个对话
    -i --icase               匹配表达式不区分大小写
    -v --invert              反转匹配表达式
    -N --no-interface        不显示界面，仅抓包
    -q --quiet               静默模式（无界面模式下不打印对话）
    -D --dump-config         打印活动配置设置并退出
    -f --config              从文件读取配置
    -F --no-config           不从默认配置文件读取配置
    -T --text                保存 pcap 为文本文件
    -R --rotate              达到抓包限制时轮转呼叫
    -T --telephone-event     抓取并解析 RTP 电话事件包
    -k --keyfile             用于解密数据包的 RSA 私钥文件
```

## 可视化快捷键

```bash
sngrep -h
```

```
Usage: sngrep [options]

Capture options:
  -d <dev>              指定抓包设备
  -i <ip>               仅监听指定 IP 的流量
  -R <file>             读取 pcap 文件而不是实时抓包
  -r                    仅显示带有 RTP 的语音流呼叫
  -c                    仅显示 SIP 呼叫（忽略注册等其他消息）
  -W <file>             将抓包数据写入 pcap 文件
  -O <file>             保存为 pcap 文件后退出
  -F <filter>           设置 BPF 过滤器

Display options:
  -N                    禁用 DNS 解析（提升性能）
  -H                    不解析主机名
  -T <sec>              超时后退出
  -l                    限制屏幕刷新率（适合远程桌面）
  -D                    启动时进入对话选择模式
  -t <mode>             设置启动模式 (live, pcap, rtp, default)
  -b <limit>            设置捕获缓冲区大小

Call list options:
  -p                    通话结束后保留在列表中
  -a                    自动接听（仅用于测试）
  -n                    不显示关闭的对话框

Filter options:
  -A                    忽略 ACK 消息
  -B                    显示空原因码 (100 Trying) 的消息
  -E                    忽略已分叉的事务响应
  -I                    仅显示 INVITE 消息
  -m <method>           仅显示指定的 SIP 方法
  -M                    仅显示匹配表达式的消息
  -X <expr>             匹配显示/隐藏对话的表达式

Other options:
  -h                    显示帮助信息
  -v                    显示版本信息
  -V                    显示详细版本信息
```

## 可视化快捷键

### 界面操作

| 快捷键 | 功能 |
|-------|------|
| `o` | 显示设置 (setting) |
| `F1` (按两次) | 显示设置配置 |
| `F10` | 显示呼叫列表列选择 |
| `PageUp` | 切换到上一个 tab |
| `PageDown` | 切换到下一个 tab |
| `Tab` | 切换按钮（accept/save/cancel） |
| `空格键` | 修改 setting 值（勾选/取消） |
| `q` / `ESC` | 退出当前界面 |

### Setting 配置界面

设置界面有四个 tab，用于配置抓包和显示选项：

| Tab | 说明 |
|-----|------|
| Capture | 抓包设置 |
| Display | 显示设置 |
| Filter | 过滤设置 |
| Advanced | 高级设置 |

### 呼叫列表列选择 (F10)

按 `F10` 可以自定义呼叫列表显示的字段列：

| 可选字段 | 说明 |
|---------|------|
| Call-ID | 呼叫标识 |
| From | 主叫号码 |
| To | 被叫号码 |
| Duration | 通话时长 |
| Method | SIP 方法 |
| Status | 状态码 |

## 使用场景

### 1. 实时监控呼叫

```bash
# 启动 sngrep 监控呼叫
sngrep -c
```

### 2. 抓取特定号码

```bash
# 抓取特定主叫/被叫号码
sngrep -cr -N "13800138000"
```

### 3. 保存抓包文件

```bash
# 保存为 pcap 格式，可用 Wireshark 分析
sngrep -O debug.pcap
```

### 4. 回放抓包文件

```bash
# 回放已保存的抓包文件
sngrep -r debug.pcap
```

## 显示模式

sngrep 支持多种显示模式：

| 模式 | 快捷键 | 说明 |
|-----|-------|------|
| Call List | `L` | 呼叫列表模式 |
| Call Flow | `F` | 呼叫流程图模式（默认） |
| Raw | `R` | 原始消息模式 |
| Filter | `I` | 过滤器设置 |

## 常见问题

### Q: 权限不足

```bash
# 使用 root 权限运行
sudo sngrep

# 或将用户添加到 wireshark 组
sudo usermod -a -G wireshark $USER
```

### Q: 找不到网络接口

```bash
# 查看可用接口
ip link show
# 或
ifconfig

# 指定接口
sngrep -i eth0
```

### Q: 性能问题

```bash
# 使用 -N 参数禁用 DNS 解析
sngrep -N

# 限制抓包范围
sngrep -cr
```

## 参考资料

- [sngrep GitHub](https://github.com/irontec/sngrep)
- [sngrep 官方文档](https://sngrep.readthedocs.io/)
