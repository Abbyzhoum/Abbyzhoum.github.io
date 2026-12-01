---
title: SIP 消息类型详解
date: '2026-03-03 17:15:23'
permalink: voip/sip/sip-messages/
categories:
  - VoIP
  - SIP 协议
tags:
  - SIP
updated: '2026-03-03 17:15:23'
collection: {profile: wiki, id: voip}
---

# SIP 消息类型详解

## 概述

SIP 定义了两种类型的消息：
1. **请求 (Request)**: 从客户端发送到服务器
2. **响应 (Response)**: 从服务器返回到客户端

所有 SIP 消息都基于文本格式，类似 HTTP，使用请求/响应模型。

---

![Pasted image 20260128163655](/voip/images/Pasted%20image%2020260128163655.png)

## SIP 请求方法

### 核心方法 (RFC 3261)

#### INVITE - 建立会话

**功能**: 发起呼叫，邀请用户参与会话

**特点**:
- 创建会话的唯一方法
- 包含 SDP 会话描述
- 需要认证
- 需要三向握手：INVITE → 200 OK → ACK

**示例**:
```sdp
INVITE sip:bob@example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
Max-Forwards: 70
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:alice@192.168.1.100:5060>
Content-Type: application/sdp
Content-Length: 234

[SDP 内容]
```

**状态要求**: 必须认证

---

#### ACK - 确认会话建立

**功能**: 确认收到最终响应（2xx），完成三向握手

**特点**:
- 仅在成功响应（2xx）后发送
- **不需要认证**
- 包含相同的 Call-ID 和 From/To 标签
- 不携带 SDP（除非 UPDATE）
- 独立事务，不属于 INVITE 事务

**示例**:
```
ACK sip:bob@example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
Max-Forwards: 70
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 ACK
Content-Length: 0
```

**状态要求**: 不需要认证

---

#### BYE - 终止会话

**功能**: 结束已建立的会话

**特点**:
- 只能在已建立的会话中发送
- 需要认证
- 由任一方发起（主动挂断）
- 按照Record-Route路由

**示例**:
```
BYE sip:bob@192.168.1.200 SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bKnashds7
Max-Forwards: 70
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314160 BYE
Contact: <sip:alice@192.168.1.100:5060>
Content-Length: 0
```

**状态要求**: 需要认证

---

#### REGISTER - 注册用户位置

**功能**: 向注册服务器注册用户的当前位置

**特点**:
- 需要认证（除首次注册外）
- 包含 Contact 头（当前地址）
- 支持过期时间
- 可以查询其他用户的注册信息

**注册流程**:
```
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
Max-Forwards: 70
To: Alice <sip:alice@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 REGISTER
Contact: <sip:alice@192.168.1.100:5060>;expires=3600
Content-Length: 0
```

**响应示例**:
```
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Alice <sip:alice@example.com>;tag=8832
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 REGISTER
Contact: <sip:alice@192.168.1.100:5060>;expires=3600
Content-Length: 0
```

**状态要求**: 需要认证（首次注册除外）

---

#### CANCEL - 取消正在进行的请求

**功能**: 取消尚未完成的请求（通常是 INVITE）

**特点**:
- **不需要认证**
- 只能取消正在处理中的请求
- 不能取消已完成的请求（如已建立的会话）
- 必须与被取消的请求有相同的 Call-ID、From、To、CSeq（但方法不同）

**使用场景**:
- 用户主动取消呼叫
- 超时后自动取消
- 收到更好的路由后取消

**示例**:
```
CANCEL sip:bob@example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
Max-Forwards: 70
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 CANCEL
Content-Length: 0
```

**状态要求**: 不需要认证

---

#### OPTIONS - 查询能力

**功能**: 查询服务器或客户端支持的能力

**特点**:
- 不需要认证
- 类似 HTTP 的 OPTIONS
- 返回 Allow、Supported、Require 等头
- 用于 keep-alive 心跳

**示例**:
```
OPTIONS sip:bob@example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
Max-Forwards: 70
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 OPTIONS
Contact: <sip:alice@192.168.1.100:5060>
Accept: application/sdp
Content-Length: 0
```

**响应示例**:
```
SIP/2.0 200 OK
Allow: INVITE, ACK, CANCEL, OPTIONS, BYE, REGISTER
Supported: timer, 100rel
Accept: application/sdp
Accept-Encoding: gzip
Allow-Events: talk, hold
Content-Length: 0
```

---

### 扩展方法

#### INFO - 传递会话中信息

**功能**: 在会话期间传递应用层信息

**特点**:
- 不需要认证
- 不会改变会话状态
- 常用于 DTMF 中继
- 传递 PSTN 信令信息

**DTMF 示例**:
```
INFO sip:bob@192.168.1.200 SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bKnashds8
Max-Forwards: 70
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314161 INFO
Contact: <sip:alice@192.168.1.100:5060>
Content-Type: application/dtmf-relay
Content-Length: 28

Signal=1
Duration=160
```

**应用场景**:
- DTMF 信号传递
- 呼叫状态更新
- 图片传递（ISUP 信令）

---

#### UPDATE - 修改会话参数

**功能**: 在会话建立前或进行中修改会话参数

**特点**:
- 需要认证
- 可以携带新的 SDP offer
- 用于修改编解码器、媒体方向等
- 类似 re-INVITE，但更安全

**示例**:
```
UPDATE sip:bob@192.168.1.200 SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bKnashds9
Max-Forwards: 70
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314162 UPDATE
Contact: <sip:alice@192.168.1.100:5060>
Content-Type: application/sdp
Content-Length: 150

[新的 SDP offer]
```

---

#### REFER - 转移呼叫

**功能**: 请求接收方联系第三方（呼叫转移）

**特点**:
- 需要认证
- 包含 Refer-To 头
- 用于呼叫转移、咨询转接

**示例**:
```
REFER sip:bob@192.168.1.200 SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bKnashds10
Max-Forwards: 70
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314163 REFER
Refer-To: <sip:carol@example.com>
Referred-By: <sip:alice@example.com>
Content-Length: 0
```

---

#### SUBSCRIBE - 订阅事件

**功能**: 订阅特定事件的通知

**特点**:
- 需要认证
- 包含 Event 头
- 用于 presence、消息等待指示等
- 建立订阅关系

**示例**:
```
SUBSCRIBE sip:bob@example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bKnashds11
Max-Forwards: 70
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314164 SUBSCRIBE
Contact: <sip:alice@192.168.1.100:5060>
Event: presence
Expires: 3600
Content-Length: 0
```

---

#### NOTIFY - 通知事件

**功能**: 向订阅者发送事件通知

**特点**:
- 需要认证
- 包含 Event 和 Subscription-State 头
- 与 SUBSCRIBE 配合使用

**示例**:
```
NOTIFY sip:alice@192.168.1.100 SIP/2.0
Via: SIP/2.0/UDP 192.168.1.200:5060;branch=z9hG4bK776
Max-Forwards: 70
To: Alice <sip:alice@example.com>;tag=1928301774
From: Bob <sip:bob@example.com>;tag=1410948204
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314165 NOTIFY
Contact: <sip:bob@192.168.1.200:5060>
Event: presence
Subscription-State: active
Content-Type: application/pidf+xml
Content-Length: 250

[Presence 信息]
```

---

#### MESSAGE - 即时消息

**功能**: 传递即时消息（类似 SMS）

**特点**:
- 不需要认证
- 独立于会话
- 支持 MESSAGE 方法的 SIP 电话
- 可以在会话外发送

**示例**:
```
MESSAGE sip:bob@example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bKnashds12
Max-Forwards: 70
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314166 MESSAGE
Contact: <sip:alice@192.168.1.100:5060>
Content-Type: text/plain
Content-Length: 12

Hello Bob!
```

---

#### PUBLISH - 发布状态

**功能**: 发布状态信息到服务器

**特点**:
- 需要认证
- 与 SUBSCRIBE 相对（发布 vs 订阅）
- 用于 presence 应用

---

## 认证要求总结

| 方法 | 是否需要认证 | 说明 |
|------|------------|------|
| **INVITE** | ✅ 需要 | 建立会话，必须验证身份 |
| **ACK** | ❌ 不需要 | 仅确认收到响应 |
| **BYE** | ✅ 需要 | 终止会话，需要验证 |
| **REGISTER** | ✅ 需要 | 注册用户位置，必须验证 |
| **CANCEL** | ❌ 不需要 | 取消请求，不涉及资源操作 |
| **OPTIONS** | ❌ 不需要 | 查询能力，不改变状态 |
| **INFO** | ❌ 不需要 | 会话内信息传递 |
| **UPDATE** | ✅ 需要 | 修改会话参数 |
| **REFER** | ✅ 需要 | 呼叫转移 |
| **SUBSCRIBE** | ✅ 需要 | 订阅事件 |
| **NOTIFY** | ✅ 需要 | 发送通知 |
| **MESSAGE** | ❌ 不需要 | 即时消息 |
| **PUBLISH** | ✅ 需要 | 发布状态 |

⚠️ **注意**: BYE 属于序列化请求，按照 Record-Route 头路由，不需要用户重新认证，但仍需要验证会话有效性。

---

## 方法对比

| 方法 | 类别 | 改变会话 | 需要 SDP | 典型用途 |
|------|------|---------|---------|---------|
| **INVITE** | 核心 | 是 | 是 | 建立会话 |
| **ACK** | 核心 | 否 | 否 | 确认建立 |
| **BYE** | 核心 | 是 | 否 | 结束会话 |
| **REGISTER** | 核心 | 否 | 否 | 用户注册 |
| **CANCEL** | 核心 | 否 | 否 | 取消请求 |
| **OPTIONS** | 核心 | 否 | 否 | 查询能力 |
| **INFO** | 扩展 | 否 | 否 | DTMF 中继 |
| **UPDATE** | 扩展 | 是 | 是 | 修改参数 |
| **REFER** | 扩展 | 是 | 否 | 呼叫转移 |
| **SUBSCRIBE** | 扩展 | 否 | 否 | 订阅事件 |
| **NOTIFY** | 扩展 | 否 | 否 | 事件通知 |
| **MESSAGE** | 扩展 | 否 | 否 | 即时消息 |
| **PUBLISH** | 扩展 | 否 | 否 | 发布状态 |

---

## 相关标准

- [RFC 3261](https://tools.ietf.org/html/rfc3261) - SIP 核心方法 (INVITE, ACK, BYE, REGISTER, CANCEL, OPTIONS)
- [RFC 3265](https://tools.ietf.org/html/rfc3265) - SIP 事件通知 (SUBSCRIBE, NOTIFY)
- [RFC 3428](https://tools.ietf.org/html/rfc3428) - SIP 即时消息 (MESSAGE)
- [RFC 3515](https://tools.ietf.org/html/rfc3515) - SIP 呼叫转移 (REFER)
- [RFC 3311](https://tools.ietf.org/html/rfc3311) - SIP 会话更新 (UPDATE)
- [RFC 6086](https://tools.ietf.org/html/rfc6086) - SIP INFO 方法

---

## 参考文档

- [SIP 组件](voip/sip/sip-components/) - SIP 网络组件详解
- [SIP 响应码](voip/sip/sip-response-codes/) - 完整的状态码列表
- [INVITE 流程](voip/sip/sip-invite-flow/) - 呼叫建立详细流程
