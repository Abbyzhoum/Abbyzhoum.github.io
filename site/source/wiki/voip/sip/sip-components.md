---
title: SIP 组件详解
date: '2026-03-03 17:15:26'
permalink: voip/sip/sip-components/
categories:
  - VoIP
  - SIP 协议
tags:
  - SIP
updated: '2026-03-03 17:15:26'
collection: {profile: wiki, id: voip}
---

# SIP 组件详解

## 概述

SIP (Session Initiation Protocol) 是一个应用层信令协议，用于创建、修改和终止多媒体会话。SIP 系统由多种组件构成，每个组件在会话建立过程中扮演不同的角色。

---

![Pasted image 20260128163620](/voip/images/Pasted%20image%2020260128163620.png)

## 核心组件

### UA (User Agent) - 用户代理

**定义**: SIP 端点设备，可以发起和接收 SIP 请求

**特点**: UA 是一个逻辑实体，可以在不同时刻充当 UAC 或 UAS

**常见实现**:
- **IP 电话** (IP Phone)
- **软电话** (Softphone)：如 Zoiper、X-Lite
- **ATA** (Analog Telephone Adapter)：模拟电话适配器
- **移动 SIP 客户端**：如 CSipSimple、Linphone
- **WebRTC 应用**

**示例**:
```
Alice 的 IP 电话 <---> Bob 的软电话
   (UA)                  (UA)
```

---

### UAC (User Agent Client) - 用户代理客户端

**定义**: 发起 SIP 请求的客户端或终端

**功能**:
- 发起 SIP 请求（INVITE、REGISTER、MESSAGE 等）
- 处理响应消息
- 维护会话状态

**行为特点**:
- 主动发起呼叫
- 发送注册请求到注册服务器
- 发送 INVITE 请求建立会话

**示例**:
```
UAC                    UAS
 |                     |
 |--- INVITE --------> |
 |<---- 100 Trying --- |
 |<---- 180 Ringing -- |
 |<---- 200 OK ------- |
 |------- ACK -------> |
```

---

### UAS (User Agent Server) - 用户代理服务器

**定义**: 接收并响应来自 UAC 的 SIP 请求的服务器

**功能**:
- 接收 SIP 请求
- 生成响应（1xx、2xx、3xx、4xx、5xx、6xx）
- 处理会话建立逻辑

**行为特点**:
- 被动接收请求
- 根据请求类型生成响应
- 可能重定向或代理请求

**示例**:
```
UAC                    UAS
 |                     |
 |--- INVITE --------> | (接收请求)
 |<---- 100 Trying --- | (临时响应)
 |<---- 180 Ringing -- | (临时响应)
 |<---- 200 OK ------- | (成功响应)
 |------- ACK -------> | (确认)
```

---

## 网络服务器组件

### Proxy Server - 代理服务器

**功能**: 作为 SIP 请求的中介，负责路由和转发 SIP 消息

**工作模式**:

1. **有状态代理 (Stateful Proxy)**
   - 维护事务状态
   - 记录请求和响应
   - 支持重传和定时器
   - 可以处理 FORK 请求（并行路由）

2. **无状态代理 (Stateless Proxy)**
   - 不维护事务状态
   - 简单转发消息
   - 性能更高但功能有限

**主要职责**:
- 路由决策（基于 Request-URI）
- 解析 DNS SRV 记录
- 添加 Record-Route 头（确保后续消息经过代理）
- 处理 FORK（并行/串行呼叫多个终端）

**典型场景**:
```
UAC            Proxy              UAS1
 |              |                  |
 |-- INVITE --> |--- INVITE ------> |
 |              |--- INVITE ------> |----> UAS2
 |              |                   |
 |<-- 200 OK --- |<-- 200 OK ------- |
 |              |<-- 486 Busy ----- |
 |              | (选择最佳响应)     |
```

---

### Redirect Server - 重定向服务器

**功能**: 不转发请求，而是告诉客户端应该联系哪个地址

**工作原理**:
1. 接收请求
2. 查询用户当前位置
3. 返回 3xx 重定向响应（包含新的联系地址）
4. 客户端直接联系新地址

**与 Proxy 的区别**:
- Proxy: 转发请求，保持在消息路径中
- Redirect: 告诉客户端新地址，退出消息路径

**示例**:
```
UAC                   Redirect Server           UAS
 |                            |                  |
 |------- INVITE ------------> |                  |
 |                            | (查询位置数据库) |
 |<------ 302 Moved --------- |                  |
 |    Contact: bob@new.com    |                  |
 |                                               |
 |---------------- INVITE ---------------------> |
 |                    (直接联系)                |
```

**应用场景**:
- 用户移动到新位置
- 负载均衡
- 时间段路由

---

### Registrar Server - 注册服务器

**功能**: 接受和处理 REGISTER 请求，维护用户位置数据库

**核心职责**:
1. 接收 REGISTER 请求
2. 验证用户身份（认证）
3. 记录用户当前 IP 地址和端口
4. 维护 Binding 表（地址映射）
5. 设置注册过期时间

**注册流程**:
```
UAC                   Registrar              Location DB
 |                         |                      |
 |-- REGISTER (无认证) ---> |                      |
 |<-- 401 Unauthorized ---- |                      |
 |                         |                      |
 |-- REGISTER (带认证) ---> |---- 存储绑定 -------> |
 |    Contact: sip:bob@    |     bob@1.2.3.4      |
 |    192.168.1.100:5060   |                      |
 |<-- 200 OK -------------- |                      |
 |    Expires: 3600         |                      |
```

**重要字段**:
- `To`: 注册的用户地址
- `Contact`: 用户当前的联系方式
- `Expires`: 注册有效期（秒）
- `Call-ID`: 唯一标识注册事务

**注册刷新**:
- 在过期前重新发送 REGISTER
- 服务器更新 Contact 地址
- 避免注册过期导致不可达

---

### PSTN Gateway - 公共交换电话网网关

**功能**: 连接 SIP 网络与传统 PSTN 网络

**作用**:
- 协议转换：SIP ↔ ISUP/SS7
- 媒体转换：RTP ↔ PCM/TDM
- 编解码转换：IP 编解码器 ↔ G.711
- 信令互通：SIP 消息 ↔ PSTN 信令

**典型场景**:
```
IP 网络                  PSTN Gateway               PSTN
 |                            |                      |
 SIP 电话                    |                      |
 |--- INVITE ----------------> |--- ISUP IAM -------> |
 |    (sip:010-12345678)      |   (010-12345678)     |
 |                            |                      |
 |<-- 200 OK ----------------- |<-- ISUP ACM -------- |
 |                            |                      |
 |<-- RTP (音频) --------------|<-- TDM 时隙 -------- |
```

**应用场景**:
- SIP 用户拨打传统电话
- 传统电话拨打 SIP 用户
- 企业语音网关
- 中继服务

---

## 组件交互场景

### 典型呼叫建立流程

```
UAC              Proxy            Registrar        Location DB      UAS
 |                 |                  |                 |            |
 |-- REGISTER ----> |                  |                 |            |
 |                 |---- REGISTER ----> |                 |            |
 |                 |                  |---- 查询 ------> |            |
 |                 |                  |<--- 返回 ------- |            |
 |                 |<--- 200 OK ------ |                 |            |
 |<-- 200 OK ------ |                  |                 |            |
 |                 |                  |                 |            |
 |-- INVITE ------> |                  |                 |            |
 |                 |---- 查询 Location DB --------------> |            |
 |                 |<--- 返回地址 ---------------------> |            |
 |                 |---- INVITE ----------------------> |            |
 |                 |<--- 180 Ringing ----------------- |            |
 |<-- 180 Ringing - |                  |                 |            |
 |                 |<--- 200 OK ---------------------- |            |
 |<-- 200 OK ------ |                  |                 |            |
 |-- ACK ---------> |                  |                 |            |
 |                 |---- ACK ------------------------> |            |
```

### 不使用代理的直连呼叫

```
UAC (发起方)                         UAS (接收方)
 |                                    |
 |-- DNS SRV 查询 ---------------------> |
 |<-- 返回 sip.example.com:5060 ------ |
 |-- INVITE sip:bob@example.com -----> |
 |<-- 100 Trying ---------------------- |
 |<-- 180 Ringing -------------------- |
 |<-- 200 OK ------------------------- |
 |-- ACK ----------------------------> |
 |<======= RTP 媒体流 ===============> |
 |-- BYE ----------------------------> |
 |<-- 200 OK ------------------------- |
```

---

## 服务器类型对比

| 服务器类型 | 主要功能 | 是否转发请求 | 状态维护 | 典型应用 |
|-----------|---------|------------|---------|----------|
| **Proxy Server** | 路由和转发 | 是 | 可选 | 企业 SIP 服务器 |
| **Redirect Server** | 地址重定向 | 否 | 无 | 用户位置服务 |
| **Registrar Server** | 用户注册 | 否 | 有 | 位置数据库 |
| **PSTN Gateway** | 协议转换 | 是 | 有 | 网络互通 |

---

## 安全组件

### SBC (Session Border Controller) - 会话边界控制器

**功能**: 位于网络边缘的安全设备

**主要特性**:
- NAT 穿透
- 媒体流控制
- DDoS 防护
- 协议互通
- 流量整形
- 监听和录音

**部署位置**:
```
互联网        SBC        企业内部网络
 |          |           |
 |<-------->|           |  (安全边界)
 |          |<--------> |
```

### Application Server - 应用服务器

**功能**: 提供增值业务

**典型业务**:
- 语音留言 (Voice Mail)
- 呼叫转移 (Call Forward)
- 会议服务器 (Conference Server)
- 呼叫中心 (Call Center)
- 计费系统 (Billing)

---

## 实际部署示例

### 企业 VoIP 系统

```
互联网
 |
 |     (防火墙/NAT)
 |
[ SBC ]
 |
 |--[ Proxy Server ]
 |    |
 |    |--[ Registrar Server ]
 |    |     |
 |    |     [ Location Database ]
 |    |
 |    |--[ Application Server ]
 |    |     |
 |    |     |--[ Voice Mail ]
 |    |     |--[ Conference ]
 |    |
 |    |--[ PSTN Gateway ]
 |          |
 |       [ PSTN ]
 |
 |
[ IP Phones ] [ Softphones ]
```

### WebRTC 架构

```
Web 浏览器                   SIP 服务器
 (WebRTC Client)             (IMS/VoIP)
 |                            |
 |-- INVITE (SIP over WS) ---> |
 |<-- 200 OK (SIP over WS) --- |
 |                            |
 |<======= RTP (DTLS-SRTP) ===> |
```

---

## 相关标准

- [RFC 3261](https://tools.ietf.org/html/rfc3261) - SIP: Session Initiation Protocol
- [RFC 3263](https://tools.ietf.org/html/rfc3263) - SIP: Locating SIP Servers
- [RFC 3264](https://tools.ietf.org/html/rfc3264) - An Offer/Answer Model with SDP

---

## 参考文档

- [SIP 消息类型](voip/sip/sip-messages/) - SIP 请求和响应详解
- [SIP 响应码](voip/sip/sip-response-codes/) - 完整的状态码列表
- [INVITE 流程](voip/sip/sip-invite-flow/) - 呼叫建立详细流程
