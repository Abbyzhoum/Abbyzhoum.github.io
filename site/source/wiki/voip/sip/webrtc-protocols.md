---
title: WebRTC 协议栈详解
date: '2026-03-03 18:01:51'
permalink: voip/sip/webrtc-protocols/
categories:
  - VoIP
  - SIP 协议
tags:
  - SIP
  - WebRTC
updated: '2026-03-03 18:01:51'
collection: {profile: wiki, id: voip}
---

# WebRTC 协议栈详解

本文档介绍 WebRTC 通信中涉及的核心协议及其功能定位。

## 协议分类概览

![Pasted image 20260128145619](/voip/images/Pasted%20image%2020260128145619.png)

### 媒体传输层


**RTP/SRTP**、**SCTP** - 用于传输媒体流，提供拥塞控制和流控制功能

### 连接建立层

**SDP**、**ICE**、**STUN**、**TURN** - 用于建立和维护网络连接

### 安全层

**DTLS** - 用于保护传输数据的安全

---

## RTCP (RTP Control Protocol)

### 概述

RTCP 为 RTP 会话提供带外统计信息和控制信息，与 RTP 协作提供多媒体数据的传输和打包功能。**RTCP 本身不传输任何媒体数据**。

### 主要功能

RTCP 定期发送以下统计信息，向媒体参与者提供服务质量（QoS）保障：

- 数据包计数
- 数据包丢失率
- 数据包延迟变化（抖动）
- 往返延迟时间（RTT）

应用程序接收到这些信息后，可以通过限制流量或更换编解码格式的方式提升服务质量。

### 带宽特性

- RTCP 流量的带宽很小，通常约为**总占用带宽的 5%**
- RTP 通常在偶数 UDP 端口上发送
- RTCP 消息将在下一个更高的奇数端口发送

### 报告类型

1. **发送者报告（Sender Report, SR）**
   - 由活跃发送方发送
   - 包含发送统计信息（发包数、字节数等）
   - 包含 RTP 时间戳与 NTP 时间戳的映射关系

2. **接收者报告（Receiver Report, RR）**
   - 由非发送方参与者发送
   - 包含接收质量反馈（丢包率、抖动等）

⚠️ **注意**: RTCP 本身不提供任何流加密或身份验证方法。

---

## SRTP (Secure Real-time Transport Protocol)

### 概述

SRTP 在 RTP 协议基础上提供安全功能，为 RTP 数据流提供：
- 加密
- 消息身份验证和完整性保护
- 重放攻击保护

### 加密与认证

**加密算法**:
- SRTP 和 SRTCP 默认加密算法为 **AES**（Advanced Encryption Standard）
- 支持 AES-CTR、AES-CM 等模式

**完整性保护**:
- SRTP 使用 **HMAC-SHA1** 算法计算数据内容的摘要
- 摘要数据附加到每个数据包的身份验证标签（Authentication Tag）

⚠️ **重要注意**: SRTP **仅加密 RTP 数据包的有效载荷**，不对标头进行加密。这样设计的目的是：
- 保持网络设备能够读取 RTP 头部信息（如序列号、时间戳）
- 支持中间网络设备进行流量工程和 QoS 处理

---

## NAT 穿透协议

### STUN (Session Traversal Utilities for NAT)

**功能**: 公网地址及端口发现协议

**工作原理**:
1. 客户端向 STUN 服务器发送请求
2. STUN 服务器返回客户端的公网地址及 NAT 类型信息
3. 客户端了解自己的网络映射关系

**网络模型**: 使用 STUN 建立的是 **P2P 网络模型**
- 网络连接直接建立在通信两端
- 无中间服务器介入
- 延迟低，效率高

### TURN (Traversal Using Relays around NAT)

**功能**: 通过数据转发穿透 NAT

**工作原理**:
1. 客户端与 TURN 服务器建立连接
2. TURN 服务器分配中继地址
3. 所有媒体流量通过 TURN 服务器转发

**网络模型**: 使用 TURN 建立的是 **流量中继网络模型**
- 通信双方都与 TURN 服务器建立连接
- 用户数据包通过 TURN 服务器进行转发
- 保证连通性，但增加服务器负载和延迟

**支持协议**: UDP 和 TCP

### STUN vs TURN 对比

| 特性 | STUN | TURN |
|------|------|------|
| 网络模型 | P2P 直连 | 中继转发 |
| 服务器负载 | 低（仅用于发现） | 高（转发所有流量） |
| 通信延迟 | 低 | 中等 |
| 适用场景 | 可直接穿透的 NAT | 对称 NAT、防火墙 |
| 成本 | 低 | 高 |

⚠️ **注意**: 实际部署中通常采用 **STUN + TURN** 混合策略：优先尝试 STUN 建立 P2P 连接，失败后回退到 TURN 中继。

---

## 其他核心协议

### DTLS (Datagram Transport Layer Security)

- 基于 TLS 的数据报版本
- 为 UDP 传输提供安全保护
- 用于 WebRTC 中的密钥交换和身份认证
- 与 SRTP 配合使用：DTLS 协商密钥，SRTP 加密媒体流

### ICE (Interactive Connectivity Establishment)

- 综合使用多种候选地址（本地地址、STUN 地址、TURN 地址）
- 自动选择最优连接路径
- 提高连接建立成功率

### SDP (Session Description Protocol)

- 描述媒体会话的能力和参数
- 包含编解码器、媒体格式、传输地址等信息
- 用于offer/answer 协商流程

### SCTP (Stream Control Transmission Protocol)

- 在 DTLS 之上建立的多流传输协议
- WebRTC DataChannel 的底层传输
- 提供可靠/不可靠传输模式
- 支持有序和无序消息传递

---

## 协议栈层次结构

```
应用层:  WebRTC API (getUserMedia, RTCPeerConnection)
         ↓
会话层:  SDP (会话描述)
         ↓
安全层:  DTLS (密钥交换、身份认证)
         ↓
传输层:  SRTP (音频/视频) | SCTP (数据通道)
         ↓
网络层:  ICE (连接选择) → STUN/TURN (NAT 穿透)
         ↓
媒体控制: RTCP (质量控制、统计反馈)
```

---

## 参考资源

- [RFC 3550 - RTP](https://tools.ietf.org/html/rfc3550)
- [RFC 3711 - SRTP](https://tools.ietf.org/html/rfc3711)
- [RFC 5245 - ICE](https://tools.ietf.org/html/rfc5245)
- [RFC 5389 - STUN](https://tools.ietf.org/html/rfc5389)
- [RFC 5766 - TURN](https://tools.ietf.org/html/rfc5766)
