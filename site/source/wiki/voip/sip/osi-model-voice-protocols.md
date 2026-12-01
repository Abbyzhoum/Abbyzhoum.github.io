---
title: OSI 模型与语音协议对照
date: '2026-03-03 18:01:51'
permalink: voip/sip/osi-model-voice-protocols/
categories:
  - VoIP
  - SIP 协议
tags:
  - SIP
updated: '2026-03-03 18:01:51'
collection: {profile: wiki, id: voip}
---

# OSI 模型与语音协议对照

## 概述

理解 OSI 七层模型对于掌握 VoIP 和 WebRTC 协议栈至关重要。通过对照 OSI 模型，我们可以清晰地了解每个协议的作用范围和层次关系。

---

## OSI 七层模型与语音协议映射

```
┌─────────────────────────────────────────────────────────────┐
│                    应用层 (Application Layer)               │
│  协议: SIP、SDP、RTSP                                        │
│  作用: 会话建立、信令协商                                    │
├─────────────────────────────────────────────────────────────┤
│                    表示层 (Presentation Layer)              │
│  协议: SDP (部分)、RTP Payload Format                       │
│  作用: 数据格式转换、编解码器协商                            │
├─────────────────────────────────────────────────────────────┤
│                    会话层 (Session Layer)                   │
│  协议: SDP、RTP/RTCP                                        │
│  作用: 会话管理、同步控制                                    │
├─────────────────────────────────────────────────────────────┤
│                    传输层 (Transport Layer)                 │
│  协议: UDP (主要)、TCP、DTLS、SRTP、SCTP                     │
│  作用: 端到端传输、安全加密                                  │
├─────────────────────────────────────────────────────────────┤
│                    网络层 (Network Layer)                   │
│  协议: IP (IPv4/IPv6)、ICMP                                 │
│  作用: 路由寻址、包转发                                     │
├─────────────────────────────────────────────────────────────┤
│              数据链路层 (Data Link Layer)                   │
│  协议: Ethernet、WiFi (802.11)、PPP                         │
│  作用: MAC 寻址、帧传输                                     │
├─────────────────────────────────────────────────────────────┤
│                    物理层 (Physical Layer)                  │
│  协议: Physical Layer (电缆、无线信号)                      │
│  作用: 比特流传输                                           │
└─────────────────────────────────────────────────────────────┘
```

---

![Pasted image 20260128163741](/voip/images/Pasted%20image%2020260128163741.png)

## 各层详细解析

### 第 7 层：应用层 (Application Layer)

**定义**: 为应用程序提供网络服务的接口

**语音协议**:

#### SIP (Session Initiation Protocol)
- **功能**: 创建、修改、终止多媒体会话
- **端口**: 5060 (UDP/TCP), 5061 (TLS)
- **作用**:
  - 用户定位
  - 呼叫建立
  - 呼叫管理
  - 呼叫释放

**示例**:
```
INVITE sip:bob@example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Content-Type: application/sdp

[SDP 会话描述]
```

#### SDP (Session Description Protocol)
- **功能**: 描述多媒体会话的参数
- **载体**: SIP 消息体
- **作用**:
  - 编解码器协商
  - 媒体地址和端口
  - 带宽信息
  - 会话时间

#### RTSP (Real Time Streaming Protocol)
- **功能**: 控制流媒体服务器
- **端口**: 554
- **应用**: 视频监控、IPTV

---

### 第 6 层：表示层 (Presentation Layer)

**定义**: 数据格式转换、加密解密、压缩解压缩

**语音协议**:

#### 编解码器 (Codecs)
- **音频编解码**:
  - **G.711 (PCM)**: 64kbps，无压缩
  - **G.729**: 8kbps，压缩语音
  - **G.722**: 宽带语音 (7kHz)
  - **Opus**: 6-510kbps，自适应

- **视频编解码**:
  - **H.264**: 广泛支持
  - **VP8/VP9**: 开源
  - **AV1**: 新一代高效率

#### SDP 格式协商
```sdp
a=rtpmap:8 PCMA/8000          # G.711 A-law
a=rtpmap:9 G722/8000          # G.722 宽带
a=rtpmap:96 opus/48000/2      # Opus 立体声
a=rtpmap:97 H264/90000        # H.264 视频
```

#### 媒体格式转换
```
原始音频 (PCM) → 编码 → G.711 → RTP 打包 → UDP 传输
```

---

### 第 5 层：会话层 (Session Layer)

**定义**: 建立、管理、终止会话连接

**语音协议**:

#### RTP (Real-time Transport Protocol)
- **功能**: 传输实时媒体数据
- **端口**: 偶数端口（如 5000）
- **特点**:
  - 无连接
  - 不可靠但实时
  - 序列号、时间戳

#### RTCP (RTP Control Protocol)
- **功能**: 传输控制信息和统计数据
- **端口**: 奇数端口（如 5001）
- **特点**:
  - QoS 监控
  - 丢包率统计
  - 往返延迟测量

⚠️ **注意**: 现代应用常使用 RTCP 复用，RTP 和 RTCP 共用端口。

#### 会话状态管理
```
会话建立: INVITE → 200 OK → ACK
会话保持: RTP 媒体流 + RTCP 反馈
会话终止: BYE → 200 OK
```

---

### 第 4 层：传输层 (Transport Layer)

**定义**: 提供端到端的数据传输服务

**语音协议**:

#### UDP (User Datagram Protocol)
- **使用场景**: RTP/RTCP 传输
- **特点**:
  - 无连接
  - 不可靠
  - 低延迟
  - 无拥塞控制

**为什么使用 UDP 而不是 TCP？**
- 实时性要求高于可靠性
- 重传会导致延迟增加
- 语音包丢失可以容忍

#### DTLS (Datagram Transport Layer Security)
- **功能**: 为 UDP 提供安全保护
- **端口**: 动态协商
- **作用**:
  - 密钥交换
  - 身份认证
  - 数据加密

**DTLS 握手**:
```
ClientHello        ServerHello
Certificate ←----- Certificate
ClientKeyExchange  ServerHelloDone
ChangeCipherSpec ←- ChangeCipherSpec
Finished         ←- Finished
```

#### SRTP (Secure RTP)
- **功能**: 加密 RTP 媒体流
- **加密算法**: AES
- **认证算法**: HMAC-SHA1
- **特点**:
  - 仅加密有效载荷
  - 不加密 RTP 头部

#### SCTP (Stream Control Transmission Protocol)
- **功能**: WebRTC DataChannel 底层传输
- **特点**:
  - 多流复用
  - 可靠/不可靠模式
  - 有序/无序传递

---

### 第 3 层：网络层 (Network Layer)

**定义**: 路由选择、逻辑寻址

**语音协议**:

#### IP (Internet Protocol)
- **IPv4**: 32 位地址
- **IPv6**: 128 位地址
- **作用**:
  - 数据包路由
  - 分片与重组
  - TTL 管理

**RTP over UDP over IP**:
```
┌─────────────┐
│   RTP 头    │
├─────────────┤
│   RTP 载荷  │  (音频/视频数据)
├─────────────┤
│   UDP 头    │  (源端口 5000, 目的端口 6000)
├─────────────┤
│   IP 头     │  (源 IP, 目的 IP)
├─────────────┤
│ 以太网帧头  │
└─────────────┘
```

#### ICMP (Internet Control Message Protocol)
- **功能**: 网络诊断
- **工具**: ping, traceroute
- **作用**:
  - 检测网络可达性
  - 测量延迟
  - MTU 发现

---

### 第 2 层：数据链路层 (Data Link Layer)

**定义**: 物理地址寻址、介质访问控制

**技术**:

#### Ethernet (IEEE 802.3)
- **速率**: 100Mbps, 1Gbps, 10Gbps
- **MAC 地址**: 网卡物理地址
- **MTU**: 1500 字节

#### WiFi (IEEE 802.11)
- **标准**: 802.11a/b/g/n/ac/ax
- **特点**: 无线传输
- **挑战**: 丢包率、抖动

#### PPP (Point-to-Point Protocol)
- **应用**: 拨号上网、VPN
- **功能**: 链路建立、认证

**以太网帧结构**:
```
+----------+----------+---------+-----+----------+
| 目标 MAC | 源 MAC   | 以太网类型| 数据 |  FCS    |
| 6 字节   | 6 字节   | 2 字节   |     | 4 字节   |
+----------+----------+---------+-----+----------+
           0x0800 (IP)
```

---

### 第 1 层：物理层 (Physical Layer)

**定义**: 比特流传输、物理连接

**介质**:

#### 有线介质
- **双绞线**: Cat5e, Cat6, Cat6a
- **光纤**: 单模、多模
- **同轴电缆**: 早期网络

#### 无线介质
- **无线电波**: WiFi, 蓝牙
- **微波**: 点对点通信
- **红外**: 短距离通信

**特性**:
- 电压标准
- 线缆规格
- 传输速率
- 连接器类型

---

## 完整的协议栈层次结构

### VoIP 呼叫建立流程

```
应用层:  SIP INVITE 消息
         ↓
表示层:  SDP Offer/Answer 协商
         ↓
会话层:  RTP/RTCP 会话建立
         ↓
传输层:  UDP 端口 (如 5000/5001)
         ↓
网络层:  IP 路由 (如 192.168.1.100 → 1.2.3.4)
         ↓
数据链路: Ethernet 帧封装 (MAC 地址)
         ↓
物理层:  电信号/光信号传输
```

### 媒体流传输

```
应用层:  音频采样 (PCM)
         ↓
表示层:  编码器压缩 (G.711 → G.729)
         ↓
会话层:  RTP 打包 (序列号、时间戳)
         ↓
传输层:  UDP 封装 (端口号)
         ↓
网络层:  IP 封装 (源/目的 IP)
         ↓
数据链路: Ethernet 帧 (源/目的 MAC)
         ↓
物理层:  物理传输
```

---

## WebRTC 协议栈

```
┌──────────────────────────────────────┐
│      WebRTC API (JavaScript)         │
│   getUserMedia, RTCPeerConnection    │
└──────────────────────────────────────┘
              ↓
┌──────────────────────────────────────┐
│       信令层 (Signaling)             │
│   SDP Offer/Answer (通过 SIP/WS)     │
└──────────────────────────────────────┘
              ↓
┌──────────────────────────────────────┐
│       安全层 (Security)              │
│   DTLS 握手 → SRTP 密钥协商          │
└──────────────────────────────────────┘
              ↓
┌──────────────────────────────────────┐
│       传输层 (Transport)             │
│   SRTP (音频/视频) | SCTP (Data)     │
└──────────────────────────────────────┘
              ↓
┌──────────────────────────────────────┐
│       网络层 (Network)               │
│   ICE (STUN/TURN) NAT 穿透           │
└──────────────────────────────────────┘
              ↓
┌──────────────────────────────────────┐
│       媒体控制 (Control)             │
│   RTCP (QoS、统计、反馈)             │
└──────────────────────────────────────┘
```

---

## 传统 VoIP vs WebRTC

### 传统 VoIP (SIP)

```
应用层: SIP + SDP
         ↓
传输层: UDP (RTP/RTCP)
         ↓
网络层: IP
         ↓
数据链路: Ethernet
```

**特点**:
- 集中控制（SIP 服务器）
- 复杂的信令流程
- 较好的互操作性

### WebRTC

```
应用层: WebRTC API + SDP
         ↓
安全层: DTLS (握手) + SRTP (媒体)
         ↓
传输层: UDP (RTP/RTCP) / SCTP (Data)
         ↓
网络层: ICE (STUN/TURN) 自动 NAT 穿透
         ↓
数据链路: Ethernet/WiFi
```

**特点**:
- P2P 架构
- 内置安全性
- 浏览器原生支持

---

## 端口号总结

| 协议 | 端口 | 层次 | 说明 |
|------|------|------|------|
| **SIP** | 5060 (UDP/TCP) | 应用层 | SIP 信令 |
| **SIPS** | 5061 (TLS) | 应用层 | 加密 SIP |
| **RTP** | 动态 (偶数) | 传输层 | 媒体流 |
| **RTCP** | 动态 (奇数/复用) | 传输层 | 控制流 |
| **STUN** | 3478 (UDP/TCP) | 应用层 | NAT 发现 |
| **TURN** | 3478 (UDP/TCP/TLS) | 应用层 | 中继服务器 |
| **DTLS** | 动态 | 传输层 | 安全 UDP |

---

## 网络层对语音质量的影响

### 第 3 层（网络层）问题

**丢包 (Packet Loss)**
- 影响: 音频断续、视频花屏
- 解决: FEC (前向纠错)、冗余编码

**延迟 (Latency)**
- 影响: 对话延迟、回声
- 目标: 单向 < 150ms

**抖动 (Jitter)**
- 影响: 声音不连贯
- 解决: Jitter Buffer (抖动缓冲)

### 第 2 层（数据链路）问题

**带宽不足**
- 影响: 丢包、延迟增加
- 解决: QoS 标记、带宽预留

**碰撞 (以太网)**
- 影响: 丢包
- 解决: 全双工交换机

**WiFi 干扰**
- 影响: 高丢包率
- 解决: 5GHz 频段、专用 AP

---

## 常见网络故障排查

### 使用 OSI 模型定位问题

**第 1-2 层（物理/数据链路）**
```bash
# 检查链路状态
ethtool eth0
ip link show

# 检查 ARP 表
ip neigh show

# Ping 本网段
ping 192.168.1.1
```

**第 3 层（网络层）**
```bash
# 检查路由
ip route show

# Ping 外网
ping 8.8.8.8

# Traceroute
traceroute google.com
```

**第 4 层（传输层）**
```bash
# 检查端口监听
netstat -tuln | grep 5060

# 测试 UDP 连通性
nc -u -v 192.168.1.100 5060
```

**第 5-7 层（会话/应用层）**
```bash
# 测试 SIP 注册
sipsak -U -s sip:example.com -u user -p password

# 抓包分析
tcpdump -i eth0 -n 'port 5060 or port 5000'

# Wireshark 过滤
sip || rtcp || rtp
```

---

## 相关标准

- [ISO/IEC 7498-1](https://www.iso.org/) - OSI 七层模型定义
- [RFC 1122](https://tools.ietf.org/html/rfc1122) - 互联网协议栈要求
- [RFC 3261](https://tools.ietf.org/html/rfc3261) - SIP 协议
- [RFC 3550](https://tools.ietf.org/html/rfc3550) - RTP/RTCP 协议

---

## 参考文档

- [WebRTC 协议栈详解](voip/sip/webrtc-protocols/) - 完整的 WebRTC 协议
- [SIP 消息类型](voip/sip/sip-messages/) - SIP 请求方法详解
- [SDP 协议](voip/sip/sdp-protocol/) - 会话描述协议
- [INVITE 流程](voip/sip/sip-invite-flow/) - SIP 呼叫建立流程

---

## 推荐学习路径

1. **基础**: 理解 OSI 七层模型的基本概念
2. **应用层**: 学习 SIP 信令流程
3. **传输层**: 掌握 RTP/RTCP、UDP
4. **安全层**: 了解 DTLS、SRTP
5. **实践**: 使用 Wireshark 抓包分析各层协议
