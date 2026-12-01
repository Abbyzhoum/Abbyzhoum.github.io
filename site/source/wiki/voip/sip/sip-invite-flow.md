---
title: INVITE 请求与响应流程
date: '2026-01-28 16:21:31'
permalink: voip/sip/sip-invite-flow/
categories:
  - VoIP
  - SIP 协议
tags:
  - SIP
updated: '2026-01-28 16:21:31'
collection: {profile: wiki, id: voip}
---

# INVITE 请求与响应流程

## 概述

INVITE 是 SIP 中最重要的方法，用于建立多媒体会话。INVITE 请求建立会话的过程被称为 **SIP 三向握手**，类似于 TCP 的三次握手。

---

## SIP 三向握手

### 对比 TCP 三次握手

**TCP 三次握手**:
```
客户端                    服务器
  |                          |
  |-------- SYN ----------> | (1)
  |                          |
  |<------- SYN+ACK -------- | (2)
  |                          |
  |-------- ACK ----------> | (3)
  |                          |
  <===== 连接建立 ========== |
```

**SIP 三向握手**:
```
UAC                       UAS
  |                         |
  |------- INVITE --------> | (1)
  |                         |
  |<------ 100 Trying ------ | (临时响应)
  |<---- 180 Ringing ------- | (临时响应)
  |<------- 200 OK -------- | (2)
  |                         |
  |-------- ACK ----------> | (3)
  |                         |
  <======= 会话建立 ======= |
```

**为什么需要三向握手？**

1. **INVITE → 200 OK**: 建立信令连接，交换 SDP
2. **ACK**: 确认收到 200 OK，完成事务
3. **可靠性**: 确保 200 OK 的可靠传输（使用重传机制）

---

## 完整的 INVITE 流程

### 场景 1: 成功建立会话

```
Alice (UAC)                     Proxy                 Bob (UAS)
   |                               |                       |
   |--- INVITE -------------------->|                       |
   |   (Offer SDP)                 |                       |
   |                               |--- INVITE -----------> |
   |                               |                       |
   |<-- 100 Trying -----------------|                       |
   |                               |<-- 100 Trying -------- |
   |                               |                       |
   |                               |<-- 180 Ringing ------- |
   |<-- 180 Ringing ----------------|                       |
   |   (播放回铃音)                |                       |
   |                               |                       |
   |                               |<-- 200 OK ----------  |
   |                               |   (Answer SDP)        |
   |<-- 200 OK --------------------|                       |
   |                               |                       |
   |--- ACK ----------------------->|                       |
   |                               |--- ACK --------------> |
   |                               |                       |
   |<========== RTP 媒体流 ===================================>|
   |                               |                       |
   |                               |                       |
```

**详细说明**:

1. **INVITE (F1)**
   - Alice 发送 INVITE 到 Proxy
   - 包含 SDP Offer（编解码器、媒体地址）
   - CSeq: 1 INVITE

2. **100 Trying (F2)**
   - Proxy 立即响应，防止 INVITE 重传
   - 表示"我收到了，正在处理"

3. **INVITE (F3)**
   - Proxy 转发 INVITE 到 Bob
   - Record-Route 头确保后续消息经过 Proxy

4. **100 Trying (F4)**
   - Bob 立即响应

5. **180 Ringing (F5)**
   - Bob 的电话开始振铃
   - 触发 Alice 播放回铃音

6. **180 Ringing (F6)**
   - Proxy 转发 180 回 Alice

7. **200 OK (F7)**
   - Bob 接听电话
   - 包含 SDP Answer（选定的编解码器）
   - Contact 头包含 Bob 的地址

8. **200 OK (F8)**
   - Proxy 转发 200 OK

9. **ACK (F9)**
   - Alice 确认收到 200 OK
   - **ACK 不包含 SDP**（除非使用 UPDATE）
   - CSeq: 1 ACK（与 INVITE 同号）

10. **ACK (F11)**
    - Proxy 转发 ACK

11. **RTP 媒体流**
    - 直接在 Alice 和 Bob 之间传输
    - 使用 SDP 中协商的地址和端口

---

### 场景 2: 被叫忙 (486 Busy Here)

```
Alice                           Proxy                  Bob
  |                               |                      |
  |--- INVITE -------------------->|                      |
  |                               |--- INVITE ---------->|
  |<-- 100 Trying -----------------|<-- 100 Trying -------|
  |                               |<-- 486 Busy Here --- |
  |<-- 486 Busy Here -------------|                      |
  |                               |                      |
  |                               |                      |
```

**流程说明**:
1. Bob 正在通话或拒绝接听
2. Bob 返回 486 Busy Here
3. Alice 收到 486，**不需要发送 ACK**
4. Alice 播放忙音

⚠️ **注意**: 对于非 2xx 响应，ACK 不会创建新事务，而是与 INVITE 同一事务。

---

### 场景 3: 取消呼叫 (CANCEL)

```
Alice                           Proxy                  Bob
  |                               |                      |
  |--- INVITE -------------------->|                      |
  |                               |--- INVITE ---------->|
  |<-- 100 Trying -----------------|                      |
  |                               |<-- 100 Trying -------|
  |                               |<-- 180 Ringing ------|
  |<-- 180 Ringing ----------------|                      |
  |                               |                      |
  |--- CANCEL -------------------->|                      |
  |                               |--- CANCEL ---------->|
  |<-- 200 OK (CANCEL) -----------|<-- 200 OK (CANCEL) --|
  |                               |<-- 487 Request Terminated
  |<-- 487 Request Terminated ----|                      |
  |                               |                      |
  |--- ACK ----------------------->|--- ACK ------------->|
  |                               |                      |
```

**流程说明**:
1. Alice 挂断或超时，发送 CANCEL
2. 服务器响应 CANCEL（200 OK）
3. 取消原 INVITE 事务（487 Request Terminated）
4. Alice 发送 ACK 确认 487

---

## 消息详细示例

### INVITE 请求

```sdp
INVITE sip:bob@example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds;rport
Max-Forwards: 70
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:alice@192.168.1.100:5060>
Subject: Call from Alice
Supported: timer,100rel,replaces
Session-Expires: 1800
Min-SE: 90
Allow: INVITE, ACK, CANCEL, OPTIONS, BYE, REGISTER, MESSAGE, INFO, UPDATE, REFER
Content-Type: application/sdp
Content-Length: 234
User-Agent: X-Lite 4.9.3

v=0
o=alice 2890844526 2890844526 IN IP4 192.168.1.100
s=Alice's Call
c=IN IP4 192.168.1.100
t=0 0

m=audio 5000 RTP/AVP 0 8 101
a=rtpmap:0 PCMU/8000
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
a=fmtp:101 0-15
a=ptime:20
a=sendrecv
```

**关键字段说明**:
- `Via`: 消息路径，branch 标识事务
- `To`: 被叫方
- `From`: 主叫方（包含 tag）
- `Call-ID`: 唯一标识会话
- `CSeq`: 命令序列号（区分事务）
- `Contact`: 直接联系地址
- `Supported`: 支持的扩展
- `Content-Type: application/sdp`: 包含会话描述

---

### 100 Trying 响应

```
SIP/2.0 100 Trying
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds;rport=5060
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Content-Length: 0
```

**特点**:
- 临时响应，不改变状态
- Via 头包含 `rport`（用于 NAT 穿透）
- 不包含 To tag（会话尚未建立）

---

### 180 Ringing 响应

```
SIP/2.0 180 Ringing
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds;rport=5060
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:bob@192.168.1.200:5060>
Content-Length: 0
```

**关键字段**:
- `To: ...;tag=as6f43ad`: **首次出现 To tag**
- `Contact`: Bob 的直接联系地址
- 触发回铃音

---

### 200 OK 响应

```
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds;rport=5060
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:bob@192.168.1.200:5060>
Supported: timer,100rel,replaces
Session-Expires: 1800;refresher=uas
Require: timer
Allow: INVITE, ACK, CANCEL, OPTIONS, BYE, REGISTER, MESSAGE, INFO, UPDATE, REFER
Content-Type: application/sdp
Content-Length: 256
User-Agent: Asterisk PBX 18.10.0

v=0
o=bob 2890844527 2890844527 IN IP4 192.168.1.200
s=Bob's Call
c=IN IP4 192.168.1.200
t=0 0

m=audio 6000 RTP/AVP 8 101
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
a=fmtp:101 0-15
a=ptime:20
a=sendrecv
```

**关键字段**:
- 包含 SDP Answer
- 选择 PCMA (8) 作为编解码器
- 媒体地址: 192.168.1.200:6000
- `Session-Expires`: 会话超时（需要定时刷新）

---

### ACK 请求

```
ACK sip:bob@192.168.1.200 SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
Max-Forwards: 70
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 ACK
Contact: <sip:alice@192.168.1.100:5060>
Content-Length: 0
```

**特点**:
- **不包含 SDP**（与 INVITE 的区别）
- CSeq 号码与 INVITE 相同
- To tag 和 From tag 都存在
- 200 OK 的重传到此结束

---

## SDP 协商流程

### Offer-Answer 模型

```
Alice                            Bob
  |                               |
  |--- INVITE (Offer SDP) -------> |
  |   - 支持: PCMU, PCMA           |
  |   - 发送到: 5000               |
  |                               |
  |                               | (选择 PCMA)
  |                               | (分配端口 6000)
  |                               |
  |<-- 200 OK (Answer SDP) ------- |
  |   - 选择: PCMA                 |
  |   - 发送到: 6000               |
  |                               |
  |--- ACK ----------------------> |
  |                               |
  |<===== RTP: Alice:5000 <==> Bob:6000 ===>|
  |                               |
```

**协商规则**:
1. Alice 在 INVITE 中提供支持的编解码器列表
2. Bob 选择一个共同支持的编解码器
3. Bob 在 200 OK 中返回选择的编解码器和地址
4. 双方开始使用协商的参数建立媒体流

---

## 重传机制

### INVITE 重传

**规则**:
- INVITE 使用定时器 T1 (初始值 500ms，RTT 估算)
- 如果在 T1 时间内未收到响应，重传 INVITE
- 重传间隔加倍：T1, 2*T1, 4*T1, 8*T1...
- 最大重传次数：7 次（Timer B = 64*T1 = 32秒）

```
UAC                  网络                 UAS
 |                     |                    |
 |--- INVITE --------> | (丢失)             |
 |                     |                    |
 | [T1 超时]           |                    |
 |--- INVITE (重传1) ->| (丢失)             |
 |                     |                    |
 | [2*T1 超时]         |                    |
 |--- INVITE (重传2) ------------------> |
 |                     |                    |
 |                     |<-- 100 Trying ---- |
```

### 200 OK 重传

**规则**:
- UAS 发送 200 OK 后启动 Timer G
- 如果未收到 ACK，重传 200 OK
- 重传间隔：T2 (2秒) 或 RTT
- Timer H 超时后停止 (64*T1 = 32秒)

```
UAC                  网络                 UAS
 |                     |                    |
 |<--- 200 OK -------- |                    |
 |                     |                    |
 | (ACK 丢失)          |                    |
 |                     |--- 200 OK (重传1)->|
 |                     |                    |
 |<--- 200 OK (重传2) -|                    |
 |                     |                    |
 |--- ACK ------------------------------> |
```

⚠️ **关键**: ACK 的可靠性通过重传 200 OK 保证，而非重传 ACK。

---

## Early Media（早期媒体）

### 概念

在会话建立前就开始传输媒体流（如回铃音、提示音）。

### 183 Session Progress

```
Alice                            Bob
  |                               |
  |--- INVITE --------------------> |
  |                               |
  |<-- 183 Session Progress ------- |
  |   (包含 SDP)                   |
  |                               |
  |<===== Early Media (回铃音) ===>|
  |                               |
  |<-- 180 Ringing ---------------- |
  |                               |
  |<-- 200 OK -------------------- |
  |                               |
  |--- ACK ----------------------> |
  |                               |
  |<======= 正式媒体流 ============>|
```

**应用场景**:
- 定制回铃音
- 语音提示（如"请输入分机号"）
- 排队音乐

---

## Record-Route 路由

### 概念

Proxy 在 INVITE 中添加 Record-Route 头，确保后续消息（如 BYE）经过 Proxy。

### 示例

```
Alice              Proxy1            Proxy2              Bob
  |                  |                  |                  |
  |--- INVITE ------>|                  |                  |
  |   + RR: Proxy1   |                  |                  |
  |                  |--- INVITE ------>|                  |
  |                  |   + RR: Proxy2   |                  |
  |                  |                  |--- INVITE ------->|
  |                  |                  |                  |
  |<-- 200 OK -------|                  |<-- 200 OK --------|
  |                  |<-- 200 OK -------|                  |
  |                  |                  |                  |
  |--- ACK ---------->|                  |--- ACK ---------->|
  |                  |                  |                  |
  |<== RTP 媒体流 ============================>|
  |                  |                  |                  |
  |                  |                  |                  |
  |--- BYE ---------->|                  |--- BYE ---------->|
  |   (按 RR 路由)    |                  |   (按 RR 路由)    |
  |                  |                  |                  |
  |<-- 200 OK -------|                  |<-- 200 OK --------|
```

**Record-Route 示例**:
```
Record-Route: <sip:proxy1.example.com;lr>
Record-Route: <sip:proxy2.example.com;lr>
```

**BYE 路由**:
```
BYE sip:bob@192.168.1.200 SIP/2.0
Route: <sip:proxy2.example.com;lr>, <sip:proxy1.example.com;lr>
...
```

---

## 会话状态机

### UAC 状态

```
空闲
  |
  | INVITE
  v
呼叫中 (Calling)
  |
  | 180 Ringing
  v
振铃中 (Proceeding)
  |
  | 200 OK
  v
完成 (Completed)
  |
  | ACK
  v
已建立 (Confirmed)
  |
  | BYE
  v
终止 (Terminated)
```

---

## 常见问题

### Q1: 为什么需要 ACK 而不是直接用 200 OK？

**答**: 可靠性。200 OK 需要重传机制，而 ACK 的确认通过 200 OK 的重传来实现，形成完整的三向握手。

### Q2: ACK 和 INVITE 的 CSeq 号码为什么相同？

**答**: ACK 属于 INVITE 事务的一部分，使用相同 CSeq 标识同一事务。

### Q3: 为什么 486 等错误响应也需要 ACK？

**答**: 非 2xx 响应的 ACK 不创建新事务，用于结束 INVITE 事务，避免服务器一直重传 486。

### Q4: 媒体流为什么不经过 Proxy？

**答**: 媒体流（RTP）直接在端点之间传输，减轻 Proxy 负载，降低延迟。如果需要经过 Proxy，可以使用 Record-Route 或媒体代理。

---

## 相关 RFC

- [RFC 3261](https://tools.ietf.org/html/rfc3261) - SIP 核心规范，第 12-13 章
- [RFC 3262](https://tools.ietf.org/html/rfc3262) - 临时响应的可靠性 (PRACK)
- [RFC 3264](https://tools.ietf.org/html/rfc3264) - Offer/Answer 模型
- [RFC 3515](https://tools.ietf.org/html/rfc3515) - REFER 方法

---

## 参考文档

- [SIP 消息类型](voip/sip/sip-messages/) - SIP 请求方法详解
- [SIP 响应码](voip/sip/sip-response-codes/) - 完整的状态码列表
- [SIP 组件](voip/sip/sip-components/) - SIP 网络组件详解
- [SDP 协议](voip/sip/sdp-protocol/) - 会话描述协议详解
