---
title: unhold-SDP-recvonly导致咨询分机收不到保持事件
date: '2026-04-01 17:52:16'
permalink: voip/fs/故障排查/unhold-SDP-recvonly导致咨询分机收不到保持事件/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - SDP
  - 故障排查
updated: '2026-04-01 17:52:16'
collection: {profile: wiki, id: voip}
---

## 问题描述

在咨询转接场景中，取消保持（unhold）后，咨询分机收不到保持事件，导致通话状态异常。

## 错误现象

### 信令抓包

![信令抓包1](/voip/images/7efa3d6e-c635-461c-b398-6452daa5ac40_capture.jpg)
![信令抓包2](/voip/images/26ded07d-5b52-48ff-af77-886de75de884_capture.jpg)
![信令抓包3](/voip/images/89926def-e7a5-461c-aa30-1a177846f0c1_1ffe93e9-dba1-4fa8-b412-3d72e18cc27c.jpg)
![信令抓包4](/voip/images/1683f08f-b239-44f2-9da8-919e2f9e2dc2_capture.jpg)

## FreeSWITCH 日志分析

### 关键日志片段

```
# 通话建立
[NOTICE] sofia.c:8729 Channel [sofia/external/59317@x.x.x.x:18627] has been answered
[DEBUG] switch_channel.c:3950 Callstate Change RINGING -> ACTIVE

# 保持状态
[DEBUG] sofia.c:7545 Channel sofia/external/59317@x.x.x.x:18627 entering state [received][100]
[DEBUG] sofia.c:7555 Remote SDP:
  a=sendonly          ← 对方发送保持（sendonly）
[DEBUG] switch_channel.c:1975 Callstate Change ACTIVE -> HELD

# 取消保持 (UNHELD)
[DEBUG] switch_channel.c:2160 Callstate Change HELD -> UNHELD
[INFO] sofia_glue.c:1651 sofia/external/59317@x.x.x.x:18627 sending invite
Local SDP:
  a=recvonly          ← 问题：unhold 时发送 recvonly

# 对方响应
[DEBUG] sofia.c:7555 Remote SDP:
  a=sendonly          ← 对方仍然是 sendonly 状态
[DEBUG] switch_core_io.c:941 Callstate Change UNHELD -> ACTIVE
```

### 日志分析

| 时间点 | 事件 | SDP 属性 | 状态 |
|-------|------|---------|------|
| 15:15:22 | 通话接听 | `a=sendrecv` | ACTIVE |
| 15:20:45 | 收到保持请求 | `a=sendonly` (对方) | HELD |
| 15:20:58 | **取消保持** | `a=recvonly` (本地发送) ❌ | UNHELD → ACTIVE |
| 15:20:58 | 对方响应 | `a=sendonly` (对方) | - |

**问题点**：unhold 时本地发送了 `a=recvonly`，应该发送 `a=sendrecv`。

## 根本原因

### SDP 属性问题

unhold 时发送的 SDP 中包含 `a=recvonly` 属性：

```
v=0
o=- 1234567890 1234567890 IN IP4 192.168.1.100
s=-
c=IN IP4 192.168.1.100
t=0 0
m=audio 12345 RTP/AVP 0 8 101
a=recvonly           ← 问题所在
a=rtpmap:0 PCMU/8000
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
```

### 问题分析

```
┌─────────────┐                    ┌─────────────┐
│   主叫      │                    │  咨询分机   │
└──────┬──────┘                    └──────┬──────┘
       │                                  │
       │ ──────────────────────────────> │
       │        unhold + SDP              │
       │        a=recvonly                │
       │                                  │
       │          ❌ 问题                  │
       │                                  │
       │    咨询分机认为:                 │
       │    对方处于保持状态               │
       │    (recvonly = 只接收)           │
       │                                  │
       │          结果:                   │
       │    收不到保持恢复事件             │
```

### SDP 属性对比

| 属性 | 含义 | 使用场景 |
|-----|------|---------|
| `sendrecv` | 发送和接收（双向通话） | 正常通话 |
| `sendonly` | 只发送（保持状态） | 主动保持 |
| `recvonly` | 只接收（被保持） | 被对方保持 |
| `inactive` | 不发送也不接收 | 完全暂停 |

**问题**：unhold 时应该使用 `sendrecv`，但实际发送了 `recvonly`。

## 解决方案

### 方案一：修正 SDP 属性

确保 unhold 时发送正确的 SDP 属性：

```xml
<!-- FreeSWITCH dialplan -->
<action application="execute" data="echoboth()"/>
<action application="export" data="sip_hold_music=local_stream://moh"/>
```

### 方案二：检查设置

```bash
# 检查 SIP 配置
fs_cli -x "sofia global siptrace on"

# 查看 profile 配置
fs_cli -x "sofia status profile internal"
```

### 方案三：使用正确的保持/取消保持方法

```xml
<!-- 保持 -->
<action application="hold" data=""/>

<!-- 取消保持 -->
<action application="unhold" data=""/>
```

## 验证方法

### 1. 抓包验证

```bash
# 抓取 SIP 包
tcpdump -i any -n -s 0 port 5060 -w unhold.pcap

# 用 Wireshark 分析 SDP
# 检查 unhold 消息中的 a= 属性
```

### 2. 检查 SDP

正确 unhold 的 SDP 应该包含：

```
v=0
o=- 1234567890 1234567890 IN IP4 192.168.1.100
s=-
c=IN IP4 192.168.1.100
t=0 0
m=audio 12345 RTP/AVP 0 8 101
a=sendrecv           ← 正确：双向通话
a=rtpmap:0 PCMU/8000
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
```

### 3. 查看 FreeSWITCH 日志

```bash
# 查看详细日志
tail -f /usr/local/freeswitch/log/freeswitch.log | grep -i "hold\|unhold"
```

## 预防措施

### 1. 咨询转接配置

确保咨询转接使用正确的保持/取消保持逻辑：

```xml
<extension name="consultation-transfer">
  <condition field="destination_number" expression="^.*$">
    <!-- 咨询转接前不保持原通话 -->
    <action application="answer"/>
    <action application="execute" data="echoboth()"/>
  </condition>
</extension>
```

### 2. 检查 SIP 设置

```xml
<!-- vars.xml -->
<X-PRE-PROCESS cmd="set" data="sip_auto_hold=false"/>
<X-PRE-PROCESS cmd="set" data="sip_compress_method=none"/>
```

## 相关知识

### SDP 流属性

| 属性 | RFC 3264 定义 |
|-----|--------------|
| `sendrecv` | 默认属性，双向媒体流 |
| `sendonly` | 只发送媒体（如保持音乐） |
| `recvonly` | 只接收媒体（被动接收） |
| `inactive` | 无媒体流 |

### SIP 保持机制

1. **发起保持**：发送 re-INVITE with `a=sendonly`
2. **接收保持**：发送 200 OK with `a=recvonly`
3. **取消保持**：发送 re-INVITE with `a=sendrecv`
4. **确认取消**：发送 200 OK with `a=sendrecv`

## 参考资料

github 参考issues：
https://github.com/signalwire/freeswitch/issues/846
https://github.com/signalwire/freeswitch/pull/2393
https://github.com/signalwire/freeswitch/commit/2e3227b50f897ab7471b09979ba25b6ca0ff5887

- [RFC 3264 - SDP Offer/Answer Model](https://datatracker.ietf.org/doc/html/rfc3264)
- [FreeSWITCH SIP 配置](https://freeswitch.org/confluence/display/FREESWITCH/SIP+Configuration)
