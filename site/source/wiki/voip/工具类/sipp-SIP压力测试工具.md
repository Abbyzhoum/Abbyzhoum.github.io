---
title: sipp-SIP压力测试工具
date: '2026-03-31 14:19:30'
permalink: voip/工具类/sipp-SIP压力测试工具/
categories:
  - VoIP
  - 工具
tags:
  - SIP
  - SIPp
updated: '2026-03-31 14:19:30'
collection: {profile: wiki, id: voip}
---

## 简介

SIPp 是一个 SIP 性能测试工具，可以模拟 UAC（客户端）和 UAS（服务器端），用于压力测试、功能测试和回归测试。

## 安装

### 1. 下载并解压

```bash
cd /data/appsystems/sipp
tar -zxf sipp-3.5.3.tar.gz
cd sipp-3.5.3
```

### 2. 安装依赖

```bash
yum install gcc gcc-c++ openssl-devel libpcap-devel ncurses-devel lksctp-tools-devel
```

### 3. 编译安装

```bash
# 编译（启用 SSL/TLS、SCTP、PCAP 支持）
./configure --with-openssl --with-pcap --with-sctp
sudo make install

sipp -v
# 输出版本信息即成功
```


## 基本使用

### 快速开始

```bash
# 格式：sipp -sn <场景> [目标服务器IP][:端口]

# UAC 模式 - 呼叫远程服务器
sipp -sn uac 192.168.1.100:5060

# UAS 模式 - 模拟服务器接收呼叫
sipp -sn uas

# 使用自定义 XML 场景文件
sipp -sf uac.xml 192.168.1.100:5060
```

### 内置场景

| 场景 | 说明 |
|-----|------|
| `uac` | 客户端，发送方 |
| `uas` | 服务器端，接收方 |
| `uac-prack` | 带 PRACK 信令的客户端（线路对接需要 PRACK 确认） |

### 参数说明

- `-sn <name>`：使用内置脚本 (built-in scenario)
- `-sf <file>`：使用 XML 场景文件

## 命令行参数

### 基本参数

| 参数 | 说明 | 示例 |
|-----|------|------|
| `-sf <file>` | 使用 XML 场景文件 | `-sf uac.xml` |
| `-sn <name>` | 使用内置场景 | `-sn uac` |
| `-s <service>` | 被叫号码/服务 | `-s 1002` |

### 性能参数

| 参数 | 说明 | 默认值 | 示例 |
|-----|------|-------|------|
| `-l <number>` | 最大并发呼叫数 | 3 (UAC) | `-l 100` |
| `-m <number>` | 总呼叫次数 | 1 | `-m 1000` |
| `-r <number>` | 每秒呼叫速率 | 1 | `-r 10` |
| `-rp <ms>` | 速率周期（毫秒） | 1000 | `-rp 500` |
| `-d <ms>` | 呼叫持续时间（毫秒） | 0 | `-d 30000` |

### 网络参数

| 参数 | 说明 | 示例 |
|-----|------|------|
| `-i <ip>` | 本地 IP 地址 | `-i 192.168.1.10` |
| `-p <port>` | 本地端口 | `-p 5060` |
| `-t <mode>` | 传输模式 | `-t u1` (UDP), `-t t1` (TCP) |
| `-max_socket <num>` | 最大 socket 数 | `-max_socket 1000` |
| `-bind_local` | 绑定到本地地址 | `-bind_local` |

### TLS/SSL 参数

| 参数 | 说明 | 示例 |
|-----|------|------|
| `-tls_cert <file>` | TLS 证书文件 | `-tls_cert cert.pem` |
| `-tls_key <file>` | TLS 私钥文件 | `-tls_key key.pem` |

### RTP 参数

| 参数 | 说明 | 示例 |
|-----|------|------|
| `-rtp_echo` | RTP 回显 | `-rtp_echo` |
| `-mp <port>` | RTP 媒体端口 | `-mp 10000` |
| `-rtp_echo_delay <ms>` | RTP 回显延迟 | `-rtp_echo_delay 20` |

### SDP 参数

| 参数 | 说明 | 示例 |
|-----|------|------|
| `-sdp <file>` | SDP 文件 | `-sdp media.sdp` |

### 超时参数

| 参数 | 说明 | 示例 |
|-----|------|------|
| `-recv_timeout <ms>` | 接收超时 | `-recv_timeout 5000` |
| `-send_timeout <ms>` | 发送超时 | `-send_timeout 1000` |
| `-timeout <seconds>` | 全局超时 | `-timeout 60` |
| `-timeout_error` | 超时视为错误 | `-timeout_error` |
| `-deadcall_wait <ms>` | 死呼叫等待时间 | `-deadcall_wait 5000` |

### SIP 协议参数

| 参数 | 说明 | 示例 |
|-----|------|------|
| `-base_cseq <num>` | 基础 CSeq 值 | `-base_cseq 100` |
| `-max_retrans <num>` | 最大重传次数 | `-max_retrans 5` |
| `-cid_str <string>` | Call-ID 字符串 | `-cid_str "test"` |

### 变量设置

| 参数 | 说明 | 示例 |
|-----|------|------|
| `-set <var> <value>` | 设置变量 | `-set domain example.com` |

### 日志与统计

| 参数 | 说明 | 示例 |
|-----|------|------|
| `-f <seconds>` | 统计刷新间隔 | `-f 5` |
| `-fd <seconds>` | 详细统计刷新间隔 | `-fd 1` |
| `-stf <file>` | 统计文件 | `-stf stats.csv` |
| `-trace_logs` | 记录日志文件 | `-trace_logs` |
| `-log <file>` | 日志文件 | `-log sipp.log` |
| `-bg` | 后台运行 | `-bg` |
| `-nostdin` | 禁用标准输入 | `-nostdin` |

### 调试参数

| 参数 | 说明 |
|-----|------|
| `-trace_msg` | 显示发送/接收的消息 |
| `-trace_err` | 显示错误 |
| `-trace_shortmsg` | 显示简短消息 |
| `-trace_screen` | 屏幕统计信息 |
| `-trace_calldebug` | 呼叫调试信息 |
| `-trace_rtt` | 显示 RTT 统计 |
| `-trace_counts` | 显示计数统计 |

## 使用场景

### 1. 基本呼叫测试

```bash
# UAC 发起呼叫
sipp -sn uac -s 1000 192.168.1.100

# UAS 接收呼叫
sipp -sn uas
```

### 2. 压力测试

```bash
# 每秒 10 个呼叫，共 1000 个
sipp -sn uac -r 10 -m 1000 192.168.1.100

# 最大并发 100 个呼叫
sipp -sn uac -l 100 192.168.1.100
```

### 3. 带 DTMF 的测试

模拟呼出，播放带内及 2833 格式的 DTMF 按键的 PCAP：

```bash
sipp -sn uac -rtp_echo -mp 10000 192.168.1.100
```

### 4. PRACK 测试（线路对接）

```bash
# 使用带 PRACK 的场景
sipp -sn uac-prack 192.168.1.100
```

### 5. 使用自定义场景

```bash
# 使用 XML 场景文件
sipp -sf my_scenario.xml -i 192.168.1.10 -p 5060 192.168.1.100
```

### 6. 后台运行

```bash
# 后台运行并保存日志
sipp -sn uac -bg -trace_screen -log sipp.log 192.168.1.100
```

### 7. 带 DTMF 的 PCAP 测试

```bash
# 使用自定义 XML 场景文件，播放包含 2833 和带内 DTMF 的 PCAP 文件
sipp -sf uac-dtmf.xml -i 192.168.10.31 -p 5040 192.168.10.12:18627 \
  -key my_ext 13900000002 \
  -key my_callee 850900008 \
  -key nat_ip 192.168.10.12 \
  -key nat_port 5040 \
  -m 1 -l 1 -r 1
```

参数说明：
| 参数 | 值 | 说明 |
|-----|---|------|
| `-sf` | uac-dtmf.xml | 场景文件 |
| `-i` | 192.168.10.31 | 本地 IP |
| `-p` | 5040 | 本地端口 |
| `-key my_ext` | 13900000002 | 主叫号码 |
| `-key my_callee` | 85095118 | 被叫号码 |
| `-key nat_ip` | 192.168.10.12 | 目标 IP |
| `-key nat_port` | 5040 | 目标端口 |
| `-m` | 1 | 总呼叫次数 |
| `-l` | 1 | 最大并发数 |
| `-r` | 1 | 每秒呼叫速率 |

## 自定义场景文件

### uac-dtmf.xml - 带 DTMF 的 INVITE 场景

模拟呼出并播放包含 2833 和带内 DTMF 的 PCAP 文件：

```xml
<?xml version="1.0" encoding="ISO-8859-1" ?>
<!DOCTYPE scenario SYSTEM "sipp.dtd">

<scenario name="invite">
  <send retrans="500" start_txn="invite">
      <![CDATA[
          INVITE sip:[my_callee]@[nat_ip]:[nat_port] SIP/2.0
          Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
          Route: <sip:[my_callee]@[nat_ip]:[nat_port];lr>
          From: sipp <sip:[my_ext]@[local_ip]:[local_port]>;tag=[pid]SIPpTag01[call_number]
          To: [my_callee] <sip:[my_callee]@[nat_ip]:[nat_port]>
          Call-ID: [call_id]
          CSeq: [cseq] INVITE
          Contact: <sip:[my_ext]@[local_ip]:[local_port]>
          Max-Forwards: 70
          Subject: Performance Test
          Allow: PRACK, INVITE, ACK, BYE, CANCEL, UPDATE, INFO, SUBSCRIBE, NOTIFY, REFER, MESSAGE, OPTIONS
          Supported: replaces, 100rel, timer, norefersub
          Content-Type: application/sdp
          Content-Length:[len]

          v=0
          o=- [pid][call_number] 23[pid][call_number] IN IP[local_ip_type] [local_ip]
          s=pjmedia
          b=AS:84
          t=0 0
          a=X-nat:0
          m=audio [media_port] RTP/AVP 8 101
          c=IN IP[media_ip_type] [media_ip]
          b=TIAS:64000
          a=rtcp:4001 IN IP[media_ip_type] [media_ip]
          a=sendrecv
          a=rtpmap:8 PCMA/8000
          a=rtpmap:101 telephone-event/8000
          a=fmtp:101 0-16
      ]]>
  </send>

  <recv response="100" optional="true" response_txn="invite"> </recv>
  <recv response="180" optional="true" response_txn="invite"> </recv>
  <recv response="183" optional="true" response_txn="invite"> </recv>
  <recv response="200" rrs="true" response_txn="invite"> </recv>

  <send ack_txn="invite">
      <![CDATA[
          ACK [next_url] SIP/2.0
          [routes]
          Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
          From: <sip:[my_ext]@[local_ip]:[local_port]>;tag=[pid]SIPpTag01[call_number]
          To: <sip:[my_callee]@[nat_ip]:[nat_port]>[peer_tag_param]
          Call-ID: [call_id]
          CSeq: [cseq] ACK
          Max-Forwards: 70
          Subject: Performance Test
          Content-Length: 0
     ]]>
  </send>

  <!-- 播放包含两种DTMF的pcap文件 -->
  <nop>
      <action>
          <exec play_pcap_audio="./2833-inband.pcap"/>
      </action>
  </nop>

  <!-- 测试时间 -->
  <pause milliseconds="600000"/>

  <send retrans="500">
      <![CDATA[
          BYE [next_url] SIP/2.0
          [routes]
          Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
          From: <sip:[my_ext]@[local_ip]:[local_port]>;tag=[pid]SIPpTag01[call_number]
          To: <sip:[my_callee]@[nat_ip]:[nat_port]>[peer_tag_param]
          Call-ID: [call_id]
          CSeq: [cseq] BYE
          Max-Forwards: 70
          Subject: Performance Test
          Content-Length: 0
      ]]>
  </send>

  <recv response="200" crlf="true"> </recv>

  <ResponseTimeRepartition value="10, 20, 30, 40, 50, 100, 150, 200"/>
  <CallLengthRepartition value="10, 50, 100, 500, 1000, 5000, 10000"/>
</scenario>
```

### uac-prack.xml - 带 PRACK 的 INVITE 场景

用于线路对接需要 PRACK 确认的场景：

```xml
<?xml version="1.0" encoding="ISO-8859-1" ?>
<!DOCTYPE scenario SYSTEM "sipp.dtd">

<scenario name="invite">
  <send retrans="500">
      <![CDATA[
          INVITE sip:[my_callee]@[nat_ip]:[nat_port] SIP/2.0
          Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
          Route: <sip:[my_callee]@[nat_ip]:[nat_port];lr>
          From: sipp <sip:[my_ext]@[local_ip]:[local_port]>;tag=[pid]SIPpTag01[call_number]
          To: [my_callee] <sip:[my_callee]@[nat_ip]:[nat_port]>
          Call-ID: [call_id]
          CSeq: [cseq] INVITE
          Contact: <sip:[my_ext]@[local_ip]:[local_port]>
          Supported: precondition, 100rel
          Require: 100rel
          Max-Forwards: 70
          Subject: Performance Test
          Content-Type: application/sdp
          Content-Length:[len]

          v=0
          o=- [pid][call_number] 23[pid][call_number] IN IP[local_ip_type] [local_ip]
          s=pjmedia
          b=AS:84
          t=0 0
          a=X-nat:0
          c=IN IP[media_ip_type] [media_ip]
          m=audio [media_port] RTP/AVP 104 102 116 8 0 18 96 97
          b=AS:41
          b=RS:600
          b=RR:2000
          a=curr:qos local none
          a=curr:qos remote none
          a=des:qos mandatory local sendrecv
          a=des:qos optional remote sendrecv
          a=maxptime:240
          a=rtpmap:104 AMR-WB/16000
          a=fmtp:104 mode-change-capability=2;max-red=0
          a=rtpmap:102 AMR/8000
          a=fmtp:102 mode-change-capability=2;max-red=0
          a=rtpmap:116 EVS/16000
          a=fmtp:116 mode-change-capability=2;max-red=220;evs-mode-switch=1;dtx=0;ch-aw-recv=-1
          a=rtpmap:8 PCMA/8000
          a=rtpmap:0 PCMU/8000
          a=rtpmap:18 G729/8000
          a=rtpmap:96 telephone-event/16000
          a=fmtp:96 0-15
          a=rtpmap:97 telephone-event/8000
          a=fmtp:97 0-15
          a=sendrecv
          a=rtcp:30615
          a=ptime:20
      ]]>
  </send>

  <recv response="100" optional="true"> </recv>
  <recv response="180" optional="true"> </recv>
  <recv response="183" rrs="true">
      <action>
          <ereg regexp=".*" search_in="hdr" header="RSeq: " check_it="true" assign_to="rseq"/>
          <ereg regexp=".*" search_in="hdr" header="CSeq: " check_it="true" assign_to="CSeq"/>
      </action>
  </recv>

  <pause milliseconds="10000"/>

  <send>
      <![CDATA[
          PRACK [next_url] SIP/2.0
          Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
          From: <sip:[my_ext]@[local_ip]:[local_port]>;tag=[pid]SIPpTag01[call_number]
          To: <sip:[my_callee]@[nat_ip]:[nat_port]>[peer_tag_param]
          Call-ID: [call_id]
          CSeq: [cseq] PRACK
          RAck: [$rseq] [$CSeq]
          Max-Forwards: 70
          Content-Length:[len]
     ]]>
  </send>

  <recv response="200" rrs="true"> </recv>
  <recv response="200" rrs="true"> </recv>

  <send>
      <![CDATA[
          ACK [next_url] SIP/2.0
          Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
          From: <sip:[my_ext]@[local_ip]:[local_port]>;tag=[pid]SIPpTag01[call_number]
          To: <sip:[my_callee]@[nat_ip]:[nat_port]>[peer_tag_param]
          Call-ID: [call_id]
          CSeq: 1 ACK
          Max-Forwards: 70
          Content-Length:[len]
     ]]>
  </send>

  <pause milliseconds="20000"/>

  <send retrans="500">
      <![CDATA[
          BYE [next_url] SIP/2.0
          [routes]
          Via: SIP/2.0/[transport] [local_ip]:[local_port];branch=[branch]
          From: <sip:[my_ext]@[local_ip]:[local_port]>;tag=[pid]SIPpTag01[call_number]
          To: <sip:[my_callee]@[nat_ip]:[nat_port]>[peer_tag_param]
          Call-ID: [call_id]
          CSeq: [cseq] BYE
          Max-Forwards: 70
          Subject: Performance Test
          Content-Length: 0
      ]]>
  </send>

  <recv response="200" crlf="true"> </recv>

  <ResponseTimeRepartition value="10, 20, 30, 40, 50, 100, 150, 200"/>
  <CallLengthRepartition value="10, 50, 100, 500, 1000, 5000, 10000"/>
</scenario>
```

### 场景文件变量说明

| 变量 | 说明 | 示例 |
|-----|------|------|
| `[my_callee]` | 被叫号码 | 85095118 |
| `[my_ext]` | 主叫号码 | 13900000002 |
| `[nat_ip]` | 目标服务器 IP | 192.168.10.12 |
| `[nat_port]` | 目标端口 | 5040 |
| `[local_ip]` | 本地 IP | 192.168.10.31 |
| `[local_port]` | 本地端口 | 5040 |
| `[media_port]` | RTP 媒体端口 | 自动分配 |
| `[call_id]` | 呼叫 ID | 自动生成 |
| `[cseq]` | CSeq 值 | 自动递增 |
| `[branch]` | Via 分支 ID | 自动生成 |

## 完整参数帮助

### 场景文件选项

```
-3pcc            : 3PCC 模式（第三方呼叫控制）
-master          : 3PCC 扩展模式：主控编号
-slave           : 3PCC 扩展模式：从属编号
-slave_cfg       : 3PCC 扩展模式：主从地址配置文件
```

### 性能与监控选项

```
-timer_resol     : 设置定时器分辨率（默认 10ms）
-max_recv_loops  : 每周期最大接收消息数（默认 1000）
-max_sched_loops : 每事件循环最大运行呼叫数（默认 1000）
-watchdog_interval: 看门狗触发间隔（默认 400）
-watchdog_reset  : 看门狗重置时间（默认 10 分钟）
```

### 日志与统计选项

```
-f               : 统计报告频率（秒，默认 1）
-trace_stat      : 将统计转储到 CSV 文件
-stat_delimiter  : 统计文件分隔符
-stf             : 统计文件名
-fd              : 统计转储日志频率（秒，默认 60）
-trace_msg       : 显示发送/接收的 SIP 消息
-message_file    : 消息日志文件名
-trace_shortmsg  : 以 CSV 格式显示 SIP 消息
-shortmessage_file: 短消息日志文件名
-trace_counts    : 转储单个消息计数
-trace_err       : 追踪意外消息到错误日志
-error_file      : 错误日志文件名
-trace_error_codes: 转储意外消息的 SIP 响应码
-trace_calldebug : 转储中止呼叫的调试信息
-calldebug_file  : 呼叫调试文件名
-trace_screen    : 退出时转储统计屏幕
-screen_file     : 屏幕文件名
-trace_rtt       : 追踪响应时间到 CSV 文件
-rtt_freq        : 每隔 freq 次调用转储响应时间
-trace_logs      : 追踪日志操作
-log_file        : 日志操作文件名
-ringbuffer_files: 旋转后保留的文件数量
-ringbuffer_size : 文件旋转前的大小
-max_log_size    : 错误/消息文件大小限制
```

## 常见问题

### Q: 权限不足

```bash
# 使用 root 权限运行
sudo sipp -sn uac 192.168.1.100
```

### Q: 端口已被占用

```bash
# 指定不同的本地端口
sipp -sn uac -p 5061 192.168.1.100
```

### Q: 连接失败

```bash
# 检查目标服务器是否可达
ping 192.168.1.100
telnet 192.168.1.100 5060
```

## 参考资料

- [SIPp 官方网站](https://sipp.sourceforge.io/)
- [SIPp GitHub](https://github.com/SIPp/sipp)
- [SIPp 文档](https://sipp.readthedocs.io/)
