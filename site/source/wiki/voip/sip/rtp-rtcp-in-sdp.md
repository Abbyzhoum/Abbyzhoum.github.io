---
title: SDP 中的 RTP 与 RTCP
date: '2026-01-28 14:53:01'
permalink: voip/sip/rtp-rtcp-in-sdp/
categories:
  - VoIP
  - SIP 协议
tags:
  - SIP
  - SDP
  - RTP
updated: '2026-01-28 14:53:01'
collection: {profile: wiki, id: voip}
---

# SDP 中的 RTP 与 RTCP

## 传统 RTP/RTCP 端口分配规则

### 基本规则

在传统的 RTP 会话中，RTP 和 RTCP 使用独立的端口：

- **RTP 端口**：偶数端口（2, 4, 6, ...）
- **RTCP 端口**：RTP 端口号 + 1（下一个奇数端口）
- **端口号范围**：1024 ～ 65535

### 端口分配示例

```
RTP  端口: 20512 (偶数)
RTCP 端口: 20513 (奇数，RTP端口+1)
```

### 功能定位

| 协议 | 功能 | 内容类型 |
|------|------|----------|
| RTP | 传输媒体流 | 音频、视频等媒体数据 |
| RTCP | 传输控制信令 | 统计信息、QoS 反馈、参与者信息 |

---

## RTCP 复用（RTCP Mux）

### 概述

在 WebRTC 和现代 SIP 应用中，引入了 **RTCP 复用（RTCP Multiplexing）**机制，允许 RTP 和 RTCP 共用同一个端口。

### SDP 协商流程

#### 1. 客户端发起 INVITE（Offer）

客户端在 INVITE 消息的 SDP 中声明支持 RTCP 复用：

```sdp
v=0
o=- 123456789 123456789 IN IP4 192.168.1.100
s=-
c=IN IP4 192.168.1.100
t=0 0

m=audio 58114 RTP/SAVPF 8 101
a=rtcp-mux              <-- 声明支持 RTCP 复用
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
a=fmtp:101 0-15
```

**关键字段说明**：
- `m=audio 58114`：音频流，使用端口 58114
- `a=rtcp-mux`：声明支持 RTP/RTCP 端口复用

#### 2. 服务端响应 200 OK（Answer）

如果服务端同意使用 RTCP 复用，在 200 OK 的 SDP 中确认：

```sdp
v=0
o=- 987654321 987654321 IN IP4 203.0.13.5
s=-
c=IN IP4 203.0.13.5
t=0 0

m=audio 20512 RTP/SAVPF 8 101
a=rtcp:9                <-- 传统 RTCP 端口偏移（备用）
a=rtcp-mux              <-- 确认使用 RTCP 复用
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
a=fmtp:101 0-15
```

**字段解析**：
- `m=audio 20512`：双方使用 20512 端口传输音频
- `a=rtcp:9`：RTCP 端口偏移量为 9（如果不复用，RTCP 端口 = 20512 + 9 = 20521）
- `a=rtcp-mux`：确认实际使用复用，RTP 和 RTCP 都在 20512 端口

### 复用机制优势

1. **简化防火墙配置**
   - 只需开放一个端口，而非两个
   - 减少 NAT 穿透复杂度

2. **提高连接建立成功率**
   - ICE 候选数量减半
   - 降低连接协商失败概率

3. **降低资源消耗**
   - 减少端口占用
   - 减少网络套接字数量

---

## SDP 属性详解

### a=rtcp-mux

**作用**：声明或确认 RTP/RTCP 端口复用

**位置**：
- Offer：表示客户端支持复用
- Answer：表示服务端同意使用复用

**兼容性**：
- WebRTC：强制要求支持
- SIP：可选，取决于终端能力

### a=rtcp:port

**作用**：指定 RTCP 端口号或端口偏移

**语法**：
```
a=rtcp:<port>              [显式指定 RTCP 端口]
a=rtcp:<port> <nettype> <addrtype> <connection-address>  [指定 RTCP 地址]
```

**示例**：
```sdp
a=rtcp:9                              # 偏移量 9
a=rtcp:20513                          # 显式指定端口
a=rtcp:20513 IN IP4 203.0.13.5       # 指定端口和地址
```

⚠️ **注意**：当存在 `a=rtcp-mux` 时，`a=rtcp` 属性通常仅作为后备方案或用于兼容性描述。

### a=rtcp-mux-only

**作用**：强制要求使用 RTCP 复用

**场景**：
- WebRTC 应用中常见
- 表示不支持独立 RTCP 端口

**示例**：
```sdp
m=audio 58114 RTP/SAVPF 8 101
a=rtcp-mux
a=rtcp-mux-only        # 如果对端不支持复用，协商失败
```

---

## 端口分配模式对比

### 传统模式（独立端口）

```
客户端                                      服务端
  |                                          |
  |  RTP  --------> [5000] -------->        |
  |  RTCP --------> [5001] -------->        |
  |                                          |
  |  <-------- [6000] -------- RTP          |
  |  <-------- [6001] -------- RTCP         |
```

**特点**：
- 需要开放 2n 个端口（n 为媒体流数量）
- 防火墙规则复杂
- ICE 候选数量多

### 复用模式（共用端口）

```
客户端                                      服务端
  |                                          |
  |  RTP/RTCP -----> [5000] -------->       |
  |  (多路复用)                              |
  |                                          |
  |  <-------- [6000] -------- RTP/RTCP     |
  |           (多路复用)                     |
```

**特点**：
- 只需开放 n 个端口
- 防火墙规则简化
- ICE 候选数量减半
- 通过包类型区分 RTP/RTCP

---

## WebRTC 标准要求

根据 [RFC 8854](https://tools.ietf.org/html/rfc8854) (Negotiating Multiplexed RTP in SDP)：

### RTCP 复用协商规则

1. **Offer 端**：
   - 必须包含 `a=rtcp-mux` 属性
   - 可选择包含 `a=rtcp-mux-only` 强制复用

2. **Answer 端**：
   - 如果支持复用，必须在 Answer 中包含 `a=rtcp-mux`
   - 如果不支持，不能包含 `a=rtcp-mux`（协商失败）

3. **向后兼容**：
   - 现代终端应优先支持复用
   - 传统终端可继续使用独立端口

---

## 实际应用示例

### 完整的 INVITE 请求

```sdp
INVITE sip:user@example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
Max-Forwards: 70
To: <sip:user@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:alice@192.168.1.100:5060>
Content-Type: application/sdp
Content-Length: 234

v=0
o=alice 2890844526 2890844526 IN IP4 192.168.1.100
s=Alice's Call
c=IN IP4 192.168.1.100
t=0 0

m=audio 58114 RTP/SAVPF 8 101
a=rtcp-mux
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
a=fmtp:101 0-15
```

### 200 OK 响应

```sdp
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds;received=192.168.1.100
To: <sip:user@example.com>;tag=asdfgh
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:bob@203.0.13.5:5060>
Content-Type: application/sdp
Content-Length: 256

v=0
o=bob 2890844527 2890844527 IN IP4 203.0.13.5
s=Bob's Call
c=IN IP4 203.0.13.5
t=0 0

m=audio 20512 RTP/SAVPF 8 101
a=rtcp:9
a=rtcp-mux
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
a=fmtp:101 0-15
```

**协商结果**：
- 双方都同意使用 RTCP 复用
- 客户端发送媒体到 20512 端口（RTP + RTCP 混合）
- 服务端发送媒体到 58114 端口（RTP + RTCP 混合）

---

## 调试与验证

### Wireshark 抓包分析

使用过滤器查看 RTP/RTCP 流：

```wireshark
# 查看特定端口的所有 RTP/RTCP 包
udp.port == 20512

# 仅查看 RTP 包
rtp

# 仅查看 RTCP 包
rtcp
```

**复用模式下的特征**：
- 同一个 UDP 端口上可见 RTP 和 RTCP 两种协议
- RTP 包：协议字段显示为 "RTP"
- RTCP 包：协议字段显示为 "RTCP"

### 检查 SDP 协商

使用 `sipgrep` 或手动检查：

```bash
# 检查 INVITE 中的 SDP
sipgrep -i "INVITE" | grep -A 20 "application/sdp"

# 检查是否有 rtcp-mux
sipgrep | grep "rtcp-mux"
```

---

## 常见问题

### Q1: 何时必须使用独立端口？

**答**：
- 与不支持 RTCP 复用的传统 SIP 终端通信
- 某些企业防火墙要求明确分离 RTP/RTCP 端口
- 特定的 SBC（会话边界控制器）配置要求

### Q2: RTCP 复用会影响性能吗？

**答**：
- 不会。通过包类型字段区分 RTP/RTCP
- 应用层解析开销可忽略
- 整体性能由于端口数减少而提升

### Q3: WebRTC 强制要求 RTCP 复用吗？

**答**：
- 是的。根据 [RFC 8854](https://tools.ietf.org/html/rfc8854)，WebRTC 要求必须支持 RTCP 复用
- 现代浏览器（Chrome、Firefox、Safari）都强制要求

---

## 相关 RFC

- [RFC 3550](https://tools.ietf.org/html/rfc3550) - RTP: A Transport Protocol for Real-time Applications
- [RFC 3605](https://tools.ietf.org/html/rfc3605) - RTCP Attribute in SDP
- [RFC 8854](https://tools.ietf.org/html/rfc8854) - Negotiating Multiplexed RTP in SDP
- [RFC 8866](https://tools.ietf.org/html/rfc8866) - SDP: Session Description Protocol

---

## 参考文档

- [webrtc-protocols.md](voip/sip/webrtc-protocols/) - WebRTC 协议栈总览
- [SDP 协议详解](相关文档链接)
