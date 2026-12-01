---
title: tcpdump-命令详解
date: '2026-07-27 15:08:39'
permalink: voip/工具类/tcpdump-命令详解/
categories:
  - VoIP
  - 工具
tags:
  - tcpdump
updated: '2026-07-27 15:08:39'
collection: {profile: wiki, id: voip}
---


> 基于 [tcpdump(1) - Linux man page](https://man7.org/linux/man-pages/man1/tcpdump.1.html) 翻译整理。
> tcpdump 是网络排障和抓包分析的基石工具，用于在网络上转储（dump）数据包。

---

## 目录

- [常用命令速查](#常用命令速查)
- [1. 名称与概述](#1-名称与概述)
- [2. 语法 Synopsis](#2-语法-synopsis)
- [3. 选项 Options](#3-选项-options)
  - [常用选项](#常用选项)
  - [进阶 / 不常用选项](#进阶--不常用选项)
- [4. 过滤表达式 expression](#4-过滤表达式-expression)
- [5. 输出格式](#5-输出格式)
- [6. 常用示例](#6-常用示例)
- [7. 兼容性与相关文档](#7-兼容性与相关文档)

---

## 常用命令速查

> 一般都用 `-w` 写入文件再用 Wireshark 分析，所以下面命令默认不带 `-n`。一句话：**实时看加 `-n`，存文件不用 `-n`**；两个参数常合并写成 `-ni any`。

### 常用命令

```bash
# 抓取所有网卡的流量，写入文件
tcpdump -i any -w /tmp/all.pcap

# 抓取与「对接推流 IP」之间的 RTP/UDP 流量并存盘（按 100MB 滚动）
tcpdump -i any udp and host <对接推流IP> -w /tmp/flow.pcap -C 100

# 抓某个端口，如 SIP 信令 5060
tcpdump -i any 'port 5060' -w /tmp/sip.pcap

# 抓与某个 IP 之间的所有包
tcpdump -i any host 192.0.2.1 -w /tmp/host.pcap

# 只抓包头前 96 字节（省空间，通常够分析 header）
tcpdump -i any 'port 5060' -s 96 -w /tmp/sip.pcap

# 抓 100 个包后自动停止
tcpdump -i any -c 100 'port 5060' -w /tmp/sip.pcap

# 长时间抓包：每 100MB 或每小时滚动、最多保留 10 个、旧文件自动 gzip
tcpdump -i any 'port 5060' -C 100 -W 10 -G 3600 -z gzip -w /tmp/sip.pcap

# 从已保存的 pcap 读取分析（读文件时才加 -n）
tcpdump -nr /tmp/flow.pcap

# 实时查看（不加 -w，加 -n 直接看屏幕）
tcpdump -ni any 'port 5060'
```

> 抓完用 `scp` 或 `sz /tmp/xxx.pcap` 拉到本地用 Wireshark 打开；`-C` 滚动会生成 `xxx.pcap1`、`xxx.pcap2`……

### 扩展 / 不常用

```bash
# 抓 TCP 会话的 SYN 和 FIN 包（连接建立与结束）—— 按位过滤
tcpdump -i any 'tcp[tcpflags] & (tcp-syn|tcp-fin) != 0' -w /tmp/synfin.pcap

# 抓端口 80 上携带 HTTP 数据的包（payload 非空）—— 复杂表达式
tcpdump -i any 'tcp port 80 and (((ip[2:2] - ((ip[0]&0xf)<<2)) - ((tcp[12]&0xf0)>>2)) != 0)'

# 抓特定协议：ICMP / ARP
tcpdump -i any icmp -w /tmp/icmp.pcap
tcpdump -i any arp -w /tmp/arp.pcap

# 按网段过滤
tcpdump -i any net 192.168.0.0/24 -w /tmp/net.pcap

# 只抓某个方向（-Q in 收 / out 发 / inout 收发）
tcpdump -i any -Q in 'port 5060' -w /tmp/in.pcap
```

---

## 1. 名称与概述

**tcpdump** —— 转储网络上的流量。

tcpdump 会根据用户指定的**布尔表达式（过滤条件）**输出匹配数据包的内容描述。默认情况下，每行输出前面会附加一个时间戳，格式为「自午夜起的时、分、秒以及秒的小数部分」。

- 使用 `-w` 可把数据包**写入文件**，便于事后分析。
- 使用 `-r` 可从**已保存的文件**读取数据包，而不是从网卡实时抓取。
- 如果不指定 `-c`，抓包会持续进行，直到收到 `SIGINT`（Ctrl+C）或 `SIGTERM` 信号为止。
- 结束时，tcpdump 会报告三类计数：
  - **captured**：实际抓取到的包数；
  - **received by filter**：被过滤器接收的包数；
  - **dropped by kernel**：因内核缓冲区不足而丢弃的包数。

---

## 2. 语法 Synopsis

```
tcpdump [ -AbdDefghHIJKlLnNOpqStuUvxX# ]
        [ -B buffer_size ]
        [ -c count ]
        [ --count ]
        [ -C file_size ]
        [ -G rotate_seconds ]
        [ -H ]
        [ -i interface ]
        [ --immediate-mode ]
        [ -j tstamp_type ]
        [ --time-stamp-type=tstamp_type ]
        [ --time-stamp-precision=tstamp_precision ]
        [ -m module ]
        [ -M secret ]
        [ --number ]
        [ --print ]
        [ --print-sampling=nth ]
        [ -Q in|out|inout ]
        [ -r file ]
        [ -s snaplen ]
        [ --snapshot-length=snaplen ]
        [ -T type ]
        [ -V file ]
        [ -w file ]
        [ -W filecount ]
        [ -y datalinktype ]
        [ -z postrotate-command ]
        [ -Z user ]
        [ expression ]
```

---

## 3. 选项 Options

### 常用选项

> 信令（SIP）、语音流（RTP）抓包最常用的一组。

| 选项 | 作用 |
|------|------|
| `-i <网卡>` | 指定监听网卡，`any` 抓所有网卡（信令/媒体可能走不同网卡，一般直接 `-i any`） |
| `-w <文件>` | 把包写入 pcap 文件，用 Wireshark 离线分析 |
| `-r <文件>` | 从已保存的 pcap 读取分析（不再实时抓） |
| `-n` | 不解析主机名/端口名，实时查看时加，加快显示 |
| `-A` | 以 ASCII 打印包内容，**看 SIP/HTTP 文本信令**最直观 |
| `-X` | 十六进制 + ASCII 打印，看二进制/媒体内容 |
| `-v` | 详细输出（可叠加 `-vv`、`-vvv`） |
| `-c <个数>` | 抓够 N 个包后停止 |
| `-s <字节>` | 快照长度，每个包抓多少字节；`-s 0` 抓整包，`-s 96` 只抓包头省空间 |
| `-C <MB>` | 单文件达 N MB（单位百万字节）即滚动新建文件 |
| `-G <秒>` | 每隔 N 秒滚动一次文件 |
| `-W <个数>` | 配合 `-C`/`-G` 限制文件总数，循环覆盖 |
| `-z <命令>` | 文件滚动后对旧文件执行命令（如 `-z gzip` 自动压缩） |

常用组合 demo：

```bash
# 抓 SIP 信令（5060）写文件，按 100MB 滚动、最多留 10 个
tcpdump -i any 'port 5060' -w sip.pcap -C 100 -W 10

# 抓 RTP 语音流（UDP 10000-20000 端口段）写文件，每小时滚动 + 自动 gzip
tcpdump -i any 'udp portrange 10000-20000' -w rtp.pcap -G 3600 -W 10 -z gzip

# 实时查看 SIP 信令文本内容（带 -A）
tcpdump -ni any -A 'port 5060'

# 抓信令但只存包头（省空间），抓 1000 个包停止
tcpdump -i any 'port 5060' -s 96 -c 1000 -w sip.pcap

# 读取已保存的 pcap 分析
tcpdump -nr sip.pcap
```

### 进阶 / 不常用选项

| 选项 | 作用 |
|------|------|
| `-D` / `--list-interfaces` | 列出可用网卡 |
| `-L` | 列出网卡支持的数据链路类型 |
| `-y <类型>` | 设置数据链路类型 |
| `-I` | Wi-Fi 监听模式（monitor mode） |
| `-p` | 不设混杂模式 |
| `-B <KiB>` | 设置抓包缓冲区大小 |
| `-K` | 跳过 IP/TCP/UDP 校验和验证 |
| `-Q in/out/inout` | 按方向抓包（收/发/收发） |
| `-e` | 打印链路层头部（MAC 地址） |
| `-q` | 快速简练模式 |
| `-x` / `-xx` | 十六进制打印（不含/含链路层头） |
| `-g` | verbose 下 IP 头后不换行 |
| `-#` / `--number` | 输出加包序号 |
| `-N` | 不显示主机名域名后缀 |
| `-f` | 外部 IPv4 地址用数字形式 |
| `-t` / `-tt` / `-ttt` / `-tttt` / `-ttttt` | 时间戳格式控制 |
| `-j` / `--time-stamp-precision` | 时间戳类型/精度（micro/nano） |
| `-S` | 打印绝对 TCP 序列号 |
| `-F <文件>` | 从文件读过滤表达式 |
| `-V <文件>` | 读文件名列表批量处理 |
| `-d` | 输出编译后的过滤匹配码 |
| `-O` | 禁用过滤优化器 |
| `-T <类型>` | 强制按指定协议解释（domain/snmp/rpc） |
| `-E spi@ipaddr algo:secret` | 解密 IPsec ESP 包 |
| `-b` | BGP 用 asdot 表示 AS 号 |
| `-M <secret>` | 校验 TCP-MD5 摘要 |
| `-m <模块>` | 加载 SMI MIB 模块 |
| `-H` | 检测 802.11s mesh 头 |
| `-l` | stdout 行缓冲 |
| `-U` | 按包缓冲输出 |
| `--count` | 只统计包数不打印 |
| `--print` | `-w` 写文件时同时打印 |
| `--print-sampling=nth` | 每 n 个包打印一次 |
| `-Z <用户>` | 抓包后降权到指定用户 |
| `-h` / `--version` | 帮助 / 版本 |

---

## 4. 过滤表达式 expression

过滤表达式是一个**布尔表达式**，决定哪些包会被抓取。它由三类限定词（qualifier）组合而成：

### 4.1 三类限定词

| 类型 | 说明 | 示例 |
|------|------|------|
| **类型限定词 type** | 标识后面的标识符属于什么类型 | `host`、`net`、`port`、`portrange` |
| **方向限定词 dir** | 指明匹配方向（源或目的） | `src`、`dst` |
| **协议限定词 proto** | 限定匹配哪个协议 | `ether`、`ip`、`ip6`、`tcp`、`udp`、`arp`、`icmp` 等 |

例如 `dst host 192.0.2.1`：`dst`（方向）+ `host`（类型）+ `192.0.2.1`（值）。

### 4.2 地址类原语（最常用）

| 写法 | 含义 |
|------|------|
| `host 192.0.2.1` | 源或目的是该主机 |
| `src host 192.0.2.1` | 源是该主机 |
| `dst host 192.0.2.1` | 目的是该主机 |
| `gateway host1` | 用作网关的数据包（源或目的解析不到该主机） |
| `net 192.168.0.0/24` 或 `net 192.168.0.0 mask 255.255.255.0` | 匹配网段 |
| `net 192.168.0` | 匹配 192.168.0.0/16 |
| `port 8080` | 源或目的端口为 8080 |
| `portrange 80-90` | 端口范围 |

### 4.3 协议类原语

| 写法 | 含义 |
|------|------|
| `ip` / `ip6` / `arp` / `tcp` / `udp` / `icmp` | 限定协议 |
| `ether host 00:11:22:33:44:55` | 匹配 MAC 地址 |
| `tcp port 80` | TCP 协议且端口为 80 |

### 4.4 逻辑与关系运算

| 运算符 | 含义 | 等价写法 |
|--------|------|----------|
| `and` / `&&` | 与 | — |
| `or` / `\|\|` | 或 | — |
| `not` / `!` | 非 | — |
| `=` / `==` / `!=` / `<` / `>` / `<=` / `>=` | 关系比较 | — |
| `+` `-` `*` `/` `&` `\|` `<<` `>>` | 算术/位运算 | — |

### 4.5 按位抓包（高级）：TCP 标志位过滤

TCP 头部第 13 字节存放控制位（URG/ACK/PSH/RST/SYN/FIN），可以用位运算精确匹配。

- 只抓**纯 SYN 包**（只有 SYN 位置 1）：`tcp[13] == 2`
- 抓**所有含 SYN 的包**（含 SYN-ACK 等）：`tcp[13] & 2 == 2`
- 抓 SYN/FIN 包：`tcp[tcpflags] & (tcp-syn\|tcp-fin) != 0`

tcpdump 也提供了命名常量简化书写：`tcp-syn`、`tcp-fin`、`tcp-rst`、`tcp-ack`、`tcp-urg`、`tcp-psh`、`tcp-ece`、`tcp-cwr`。

> **小贴士**：推荐优先用命名常量（`tcp[tcpflags] & tcp-syn != 0`）而不是裸数字 `tcp[13] == 2`，可读性更好。

---

## 5. 输出格式

输出格式取决于被监控的协议：

### 链路层头部（`-e`）
显示以太网地址、协议、包长度。

### IPv4 数据包
`-v` 详细模式会显示：`tos, ttl, id, offset, flags, proto, length, options`。

### TCP 数据包
标准格式：

```
src > dst: Flags [tcpflags], seq data-seqno, ack ackno, win window, urg urgent, options [opts], length len
```

- 序列号默认是**相对值**，加 `-S` 显示绝对值。
- 标志位符号：`S`=SYN、`A`=ACK、`F`=FIN、`R`=RST、`P`=PSH、`U`=URG。

### UDP 数据包
格式简单：

```
src > dst: udp length
```

### 名称服务器请求/响应（DNS）
显示 DNS 查询与响应，标记符号含义：
- `+` 表示期望递归（recursion desired）
- `-` 表示递归可用（recursion available）
- `*` 表示权威回答（authoritative answer）

### 其他协议
对 SMB/CIFS/NFS/AFS 等有丰富的解码支持，会显示 RPC 调用、事务 ID、文件句柄等。

---

## 6. 常用示例

```bash
# 1. 抓取所有网卡上的包（Linux）
tcpdump -ni any

# 2. 抓取 8080 端口的所有包
tcpdump -n 'port 8080'

# 3. 抓取发往或来自 192.0.2.1 的所有包
tcpdump -n 'host 192.0.2.1'

# 4. 抓取来自 192.0.2.1 且端口为 53（DNS）的包
tcpdump -n 'src host 192.0.2.1 and port 53'

# 5. 抓取所有 ICMP 包
tcpdump -n icmp

# 6. 把 8080 端口的包写入文件
tcpdump -v -w out.pcap 'port 8080'

# 7. 在每行输出前打印包序号
tcpdump -n -# 'port 8080'

# 8. 打印 TCP 会话的 SYN 和 FIN 包（连接建立与结束）
tcpdump -n 'tcp[tcpflags] & (tcp-syn|tcp-fin) != 0'

# 9. 抓取所有 IPv4 中、端口 80 上携带 HTTP 数据的包
tcpdump -n 'tcp port 80 and (((ip[2:2] - ((ip[0]&0xf)<<2)) - ((tcp[12]&0xf0)>>2)) != 0)'
```

### 实战技巧

- **抓取后离线分析**：先用 `-w file.pcap` 存盘，再用 `-r file.pcap` 读回分析，避免实时过滤耗时。
- **避免 DNS 反解拖慢抓包**：永远加 `-n`（或 `-nn` 连端口号也不解析）。
- **长抓包文件滚动**：`-C 100 -W 10 -G 3600 -z gzip`：每 100MB 或每小时滚动、最多保留 10 个、旧文件自动 gzip。
- **只抓包头节省空间**：`-s 0` 或 `-s 96` 抓每个包前 96 字节（通常足够分析 header）。
- **生产环境抓包权限**：用 `-Z tcpdump` 抓完即丢权限，更安全。

---

## 7. 兼容性与相关文档

**运行依赖**：需要 libpcap 1.0 或更高版本。TCP 标志位名称 `tcp-ece` 和 `tcp-cwr` 需要 libpcap 1.9.0+。

**相关文档**：`stty(1)`、`pcap(3PCAP)`、`pcap-savefile`、`pcap-filter`、`pcap-tstamp`。

**作者**：最初由 Lawrence Berkeley National Laboratory 的 Van Jacobson、Craig Leres 和 Steven McCanne 编写；现由 The Tcpdump Group 维护，IPv6/IPsec 支持来自 WIDE/KAME 项目。

**已知缺陷**：
- 不能正确重组 IP 分片，导致长度计算不准确；
- DNS 反向查询（inverse query）无法正确 dump；
- 跨夏令时切换的抓包，时间戳会偏差。

---

> 文档整理自官方 man page，结合实际使用经验补充了实战技巧部分。如有疑问或发现疏漏，欢迎对照原版 man page 校验。
