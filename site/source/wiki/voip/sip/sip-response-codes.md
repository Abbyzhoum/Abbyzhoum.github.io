---
title: SIP 响应码详解
date: '2026-03-03 17:15:22'
permalink: voip/sip/sip-response-codes/
categories:
  - VoIP
  - SIP 协议
tags:
  - SIP
updated: '2026-03-03 17:15:22'
collection: {profile: wiki, id: voip}
---

# SIP 响应码详解

## 概述

SIP 响应码与 HTTP 类似，使用三位数字码表示请求的处理结果。响应码分为六类：

- **1xx** (临时响应): 请求已接收，正在处理
- **2xx** (成功响应): 请求已成功接收、理解和接受
- **3xx** (重定向): 需要进一步操作才能完成请求
- **4xx** (客户端错误): 请求包含错误或无法完成
- **5xx** (服务器错误): 服务器无法处理有效请求
- **6xx** (全局失败): 任何服务器都无法处理请求

---

## 1xx - 临时响应 (Provisional Responses)

**说明**: 表示请求已接收，但处理尚未完成。临时响应不影响事务状态。

### 100 Trying

**含义**: 服务器正在尝试处理请求

**用途**:
- 防止客户端重传 INVITE
- 告诉客户端"我收到了，正在处理"

**示例**:
```
SIP/2.0 100 Trying
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Content-Length: 0
```

---

### 180 Ringing

**含义**: 被叫用户正在振铃

**用途**:
- 告知主叫方"电话正在响"
- 触发回铃音

**示例**:
```
SIP/2.0 180 Ringing
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:bob@192.168.1.200:5060>
Content-Length: 0
```

---

### 181 Call is Being Forwarded

**含义**: 呼叫正在被转发到另一个地址

**用途**:
- 呼叫转移场景
- 告知主叫方呼叫被重定向

---

### 182 Queued

**含义**: 被叫用户暂时无法接听，已进入队列

**用途**:
- 呼叫中心场景
- 通知主叫方等待

---

### 183 Session Progress

**含义**: 会话建立进度信息

**用途**:
- 提前返回 SDP (Early Media)
- 用于回铃音、提示音
- 建立早期媒体流

**示例**:
```
SIP/2.0 183 Session Progress
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:bob@192.168.1.200:5060>
Content-Type: application/sdp
Content-Length: 234

[SDP - 包含回铃音的媒体流]
```

---

## 2xx - 成功响应 (Successful Responses)

### 200 OK

**含义**: 请求成功完成

**常见用途**:
- INVITE 成功（会话建立）
- REGISTER 成功（注册完成）
- BYE 成功（会话结束）
- OPTIONS 成功（能力查询）

**INVITE 200 OK 示例**:
```
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:bob@192.168.1.200:5060>
Content-Type: application/sdp
Content-Length: 256

[SDP Answer]
```

**REGISTER 200 OK 示例**:
```
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Alice <sip:alice@example.com>;tag=8832
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 REGISTER
Contact: <sip:alice@192.168.1.100:5060>;expires=3600
Date: Fri, 28 Jan 2026 12:00:00 GMT
Content-Length: 0
```

---

### 202 Accepted

**含义**: 请求已接受，但处理尚未完成

**用途**:
- 用于 REFER 请求
- 表示呼叫转移已接受

---

## 3xx - 重定向响应 (Redirection Responses)

### 300 Multiple Choices

**含义**: 有多个地址可供选择

**用途**:
- 请求的地址有多个选项
- 响应包含 Contact 列表

---

### 301 Moved Permanently

**含义**: 用户已永久移动到新地址

**用途**:
- 用户号码永久变更
- 客户端应更新缓存

**示例**:
```
SIP/2.0 301 Moved Permanently
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@old-company.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:bob@new-company.com>
Content-Length: 0
```

---

### 302 Moved Temporarily

**含义**: 用户临时位于其他地址

**用途**:
- 用户临时转移
- 呼叫前转
- 最常见的重定向响应

**示例**:
```
SIP/2.0 302 Moved Temporarily
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Contact: <sip:bob@mobile.example.com>;expires=3600
Content-Length: 0
```

---

### 305 Use Proxy

**含义**: 必须通过代理服务器访问

**用途**:
- 强制使用代理
- 响应包含代理地址

---

### 380 Alternative Service

**含义**: 请求的服务不可用，但提供了替代服务

**用途**:
- 媒体类型不支持
- 提供替代服务号码

---

## 4xx - 客户端错误 (Client Error Responses)

### 400 Bad Request

**含义**: 请求格式错误或包含语法错误

**常见原因**:
- 缺少必需的头字段
- 头字段格式错误
- SIP 版本错误

**示例**:
```
SIP/2.0 400 Bad Request
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Content-Length: 0
```

---

### 401 Unauthorized

**含义**: 请求需要用户认证

**用途**:
- 服务器要求身份验证
- 包含 WWW-Authenticate 头
- 客户端需要使用认证重新请求

**示例**:
```
SIP/2.0 401 Unauthorized
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Alice <sip:alice@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 REGISTER
WWW-Authenticate: Digest realm="example.com", nonce="1a2b3c4d", algorithm=MD5, qop="auth"
Content-Length: 0
```

⚠️ **处理流程**:
1. 客户端收到 401
2. 提取 WWW-Authenticate 参数
3. 生成 Authorization 头（包含用户名密码的哈希）
4. 重新发送请求

---

### 402 Payment Required

**含义**: 保留（用于未来计费）

---

### 403 Forbidden

**含义**: 服务器理解请求，但拒绝执行

**常见原因**:
- 用户权限不足
- IP 地址被阻止
- 域名不在允许列表

**与 401 的区别**:
- 401: 可以通过认证解决
- 403: 认证也无法解决（权限问题）

---

### 404 Not Found

**含义**: 用户不存在

**常见原因**:
- 用户名错误
- 域名不存在
- 用户未注册

**示例**:
```
SIP/2.0 404 Not Found
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Content-Length: 0
```

---

### 405 Method Not Allowed

**含义**: 请求的方法不被支持

**示例**:
```
SIP/2.0 405 Method Not Allowed
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 MESSAGE
Allow: INVITE, ACK, CANCEL, BYE, OPTIONS, REGISTER
Content-Length: 0
```

---

### 406 Not Acceptable

**含义**: 请求的内容类型不可接受

---

### 407 Proxy Authentication Required

**含义**: 需要代理服务器认证

**用途**:
- 与 401 类似，但是针对代理
- 包含 Proxy-Authenticate 头

**示例**:
```
SIP/2.0 407 Proxy Authentication Required
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Proxy-Authenticate: Digest realm="proxy.example.com", nonce="xyz123"
Content-Length: 0
```

---

### 408 Request Timeout

**含义**: 请求超时

**常见原因**:
- 未及时收到响应
- 服务器处理超时
- 网络延迟

---

### 409 Conflict

**含义**: 请求与当前状态冲突

**常见原因**:
- 重复注册
- 会话已存在

---

### 410 Gone

**含义**: 用户曾经存在，但现在已不可用

**与 404 的区别**:
- 404: 不存在
- 410: 曾经存在，现已永久移除

---

### 413 Request Entity Too Large

**含义**: 请求体过大

**常见原因**:
- SDP 内容过大
- MESSAGE 消息过长

---

### 414 Request-URI Too Long

**含义**: 请求 URI 过长

---

### 415 Unsupported Media Type

**含义**: 不支持的媒体类型

**常见原因**:
- Content-Type 不支持
- SDP 格式错误

---

### 416 Unsupported URI Scheme

**含义**: 不支持的 URI 方案

**示例**: 支持 `sip:` 但不支持 `tel:`

---

### 417 Bad Extension

**含义**: Required 头中的扩展不支持

---

### 420 Bad Extension

**含义**: Require 头中的扩展不支持

---

### 421 Extension Required

**含义**: 需要特定的扩展支持

---

### 422 Session Interval Too Small

**含义**: 会话间隔太小

---

### 423 Interval Too Brief

**含义**: 过期时间太短

**用途**:
- 注册的 Expires 值太小

---

### 480 Temporarily Unavailable

**含义**: 用户暂时不可用

**常见原因**:
- 用户离线
- 用户 DND (请勿打扰)
- 用户正在通话中（但未返回 486）

---

### 481 Call/Transaction Does Not Exist

**含义**: 呼叫或事务不存在

**常见原因**:
- ACK 发送到不存在的会话
- BYE 发送到已结束的会话
- CANCEL 发送到已完成的请求

---

### 482 Loop Detected

**含义**: 检测到路由环

---

### 483 Too Many Hops

**含义**: 跳数过多（Max-Forwards 达到 0）

---

### 484 Address Incomplete

**含义**: 地址不完整

---

### 485 Ambiguous

**含义**: 地址不明确

---

### 486 Busy Here

**含义**: 被叫方忙

**常见原因**:
- 用户正在通话
- 用户拒绝接听

**示例**:
```
SIP/2.0 486 Busy Here
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>;tag=as6f43ad
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Content-Length: 0
```

---

### 487 Request Terminated

**含义**: 请求已终止

**常见原因**:
- 请求被 CANCEL 取消
- 事务超时

---

### 488 Not Acceptable Here

**含义**: 此处不接受请求参数

**常见原因**:
- 编解码器不匹配
- 会话参数不兼容

---

### 491 Request Pending

**含义**: 已有相同请求在处理中

**用途**:
- 重新收到 INVITE
- 防止重复请求

---

### 493 Undecipherable

**含义**: 无法解密

---

### 500 Server Internal Error

**含义**: 服务器内部错误

**常见原因**:
- 服务器程序错误
- 数据库故障
- 配置错误

---

### 501 Not Implemented

**含义**: 服务器不支持此功能

**常见原因**:
- 方法未实现
- 扩展不支持

---

### 502 Bad Gateway

**含义**: 网关错误

**常见原因**:
- 下游服务器无响应
- 网关配置错误

---

### 503 Service Unavailable

**含义**: 服务暂时不可用

**常见原因**:
- 服务器过载
- 维护模式
- Retry-After 头指示重试时间

**示例**:
```
SIP/2.0 503 Service Unavailable
Via: SIP/2.0/UDP 192.168.1.100:5060;branch=z9hG4bK776asdhds
To: Bob <sip:bob@example.com>
From: Alice <sip:alice@example.com>;tag=1928301774
Call-ID: a84b4c76e66710@pc33.example.com
CSeq: 314159 INVITE
Retry-After: 60
Content-Length: 0
```

---

### 504 Server Time-out

**含义**: 服务器超时

**常见原因**:
- 下游服务器未及时响应
- 网络延迟

---

### 505 Version Not Supported

**含义**: 不支持的 SIP 版本

---

### 513 Message Too Large

**含义**: 消息过大

---

## 6xx - 全局失败 (Global Failure Responses)

### 600 Busy Everywhere

**含义**: 所有目标都忙

**与 486 的区别**:
- 486: 当前忙，可以稍后再试
- 600: 所有地方都忙，不要再试

---

### 603 Decline

**含义**: 明确拒绝

**常见原因**:
- 用户主动拒绝
- 策略禁止

---

### 604 Does Not Exist Anywhere

**含义**: 用户在任何地方都不存在

---

### 606 Not Acceptable

**含义**: 会话参数不可接受

**常见原因**:
- 媒体格式不兼容
- 带宽不足

---

## 常见响应码速查表

| 响应码 | 含义 | 类别 | 处理建议 |
|-------|------|------|---------|
| **100** | 正在处理 | 临时 | 等待后续响应 |
| **180** | 振铃中 | 临时 | 播放回铃音 |
| **183** | 会话进度 | 临时 | 处理 Early Media |
| **200** | 成功 | 成功 | 继续后续流程 |
| **301** | 永久移动 | 重定向 | 更新地址后重试 |
| **302** | 临时移动 | 重定向 | 联系新地址 |
| **400** | 请求错误 | 客户端错误 | 修正请求后重试 |
| **401** | 未授权 | 客户端错误 | 添加认证后重试 |
| **404** | 不存在 | 客户端错误 | 检查用户名/域名 |
| **407** | 代理认证 | 客户端错误 | 添加代理认证 |
| **480** | 暂时不可用 | 客户端错误 | 稍后重试 |
| **486** | 忙碌 | 客户端错误 | 稍后重试 |
| **487** | 已终止 | 客户端错误 | 停止重试 |
| **500** | 服务器错误 | 服务器错误 | 联系管理员 |
| **503** | 服务不可用 | 服务器错误 | 等待后重试 |
| **600** | 全局忙 | 全局失败 | 放弃尝试 |

---

![Pasted image 20260128163722](/voip/images/Pasted%20image%2020260128163722.png)

## 相关 RFC

- [RFC 3261](https://tools.ietf.org/html/rfc3261) - SIP 响应码定义
- [RFC 3262](https://tools.ietf.org/html/rfc3262) - 临时响应的可靠性 (1xxrel)
- [RFC 3313](https://tools.ietf.org/html/rfc3313) - 响应码 423
- [RFC 4412](https://tools.ietf.org/html/rfc4412) - 响应码 408, 484, 485
- [RFC 5393](https://tools.ietf.org/html/rfc5393) - 响应码 423

---

## 参考文档

- [SIP 消息类型](voip/sip/sip-messages/) - SIP 请求方法详解
- [SIP 组件](voip/sip/sip-components/) - SIP 网络组件
- [INVITE 流程](voip/sip/sip-invite-flow/) - 呼叫建立详细流程
