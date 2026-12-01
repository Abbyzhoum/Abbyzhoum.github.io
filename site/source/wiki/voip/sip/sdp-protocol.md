---
title: SDP 协议详解
date: '2026-01-28 15:05:45'
permalink: voip/sip/sdp-protocol/
categories:
  - VoIP
  - SIP 协议
tags:
  - SIP
  - SDP
updated: '2026-01-28 15:05:45'
collection: {profile: wiki, id: voip}
---

# SDP 协议详解

## 概述

**SDP (Session Description Protocol)** - 会话描述协议

SDP 是一种基于文本的协议，用于描述多媒体会话的参数和能力。它本身不传输媒体数据，而是用于协商通信参数，告知对端：
- 我要发送什么类型的媒体（音频、视频、数据）
- 使用什么编解码器
- 在哪个地址和端口接收
- 有什么网络能力和偏好

**标准文档**: [RFC 4566](https://tools.ietf.org/html/rfc4566)

**应用场景**:
- SIP 会话建立（INVITE/200 OK）
- WebRTC Offer/Answer 协商
- RTSP 会话描述

---

## SDP 结构概览

### 整体结构

```
会话级描述
  ├─ 协议版本
  ├─ 发起者信息
  ├─ 会话名称
  ├─ 连接信息
  ├─ 时间描述
  └─ 会话级属性

媒体级描述 (可多个)
  ├─ m= (媒体行)
  ├─ 媒体标题
  ├─ 连接信息 (可选)
  ├─ 编解码器列表
  └─ 媒体级属性
```

### 层次关系

- **会话级 (Session Level)**: 适用于所有媒体流的通用参数
- **媒体级 (Media Level)**: 特定媒体流的参数（会覆盖会话级设置）

---

## 完整字段列表

### 会话级必需字段

#### v= (Protocol Version)

**语法**: `v=<protocol version>`

**说明**: SDP 协议版本号，当前固定为 0

**示例**:
```sdp
v=0
```

#### o= (Origin)

**语法**: `o=<username> <sess-id> <sess-version> <nettype> <addrtype> <unicast-address>`

**字段说明**:
- `username`: 发起者的用户名（`-` 表示无用户名）
- `sess-id`: 会话唯一标识符
- `sess-version`: 会话版本号（每次会话修改后递增）
- `nettype`: 网络类型（IN = Internet）
- `addrtype`: 地址类型（IP4/IP6）
- `unicast-address`: IP 地址

**示例**:
```sdp
o=alice 2890844526 2890844527 IN IP4 192.168.1.100
o=- 123456789 123456789 IN IP4 203.0.13.5  # 无用户名
```

#### s= (Session Name)

**语法**: `s=<session name>`

**说明**: 会话名称，不能为空（通常用 `-` 表示无具体名称）

**示例**:
```sdp
s=Video Conference
s=-
```

#### t= (Time)

**语法**: `t=<start-time> <stop-time>`

**字段说明**:
- `start-time`: 会话开始时间（NPT 时间戳，0 表示不限）
- `stop-time`: 会话结束时间（0 表示不限）

**示例**:
```sdp
t=0 0                          # 持续会话（不限制时间）
t=3375484322 3375519922        # 特定时间段
```

---

### 会话级可选字段

#### i= (Session Information)

**语法**: `i=<session-description>`

**说明**: 会话的文本描述信息（UTF-8 编码）

**示例**:
```sdp
i=Quarterly Team Meeting
```

#### u= (URI)

**语法**: `u=<uri>`

**说明**: 描述会话的 URI 链接

**示例**:
```sdp
u=http://www.example.com/conference/12345
```

#### e= (Email)

**语法**: `e=<email-address>`

**说明**: 会话联系人的电子邮件地址

**示例**:
```sdp
e=alice@example.com
e=Bob Doe <bob@example.com>
```

#### p= (Phone)

**语法**: `p=<phone-number>`

**说明**: 会话联系人的电话号码

**示例**:
```sdp
p=+1-234-567-8900
```

#### c= (Connection Information)

**语法**: `c=<nettype> <addrtype> <connection-address>`

**说明**: 连接地址信息
- 如果所有媒体使用相同地址，在会话级声明一次
- 如果媒体使用不同地址，在各媒体行中声明

**示例**:
```sdp
c=IN IP4 192.168.1.100
c=IN IP6 2001:db8::1
c=IN IP4 224.2.1.1/127         # 多播地址 + TTL
```

#### b= (Bandwidth)

**语法**: `b=<bwtype>:<bandwidth>`

**带宽类型**:
- `CT`: 会议总带宽 (Conference Total)
- `AS`: 应用层最大带宽 (Application Specific)，单位 kbps

**示例**:
```sdp
b=CT:1000                      # 会议总带宽 1000 kbps
b=AS:512                       # 单个流最大 512 kbps
```

#### z= (Time Zones)

**语法**: `z=<adjustment-time> <offset> <adjustment-time> <offset> ...`

**说明**: 时区调整信息（用于夏令时等）

**示例**:
```sdp
z=2882844526 -1h 2898848070 0
```

#### k= (Encryption Key)

**语法**: `k=<method>[:<encryption key>]`

**加密方法**:
- `clear`: 明文密钥
- `base64`: Base64 编码密钥
- `uri`: 密钥所在 URI
- `prompt`: 提示用户输入

**示例**:
```sdp
k=clear:password
k=base64:AFKIDJHIUSDHI...
k=prompt
```

⚠️ **注意**: SDP 密钥传输已被现代安全机制（如 DTLS-SRTP）取代，不推荐使用。

#### a= (Session Attributes)

**语法**: `a=<attribute>`
或 `a=<attribute>:<value>`

**说明**: 会话级属性，用于扩展会话描述

**常见会话级属性**:
```sdp
a=recvonly                    # 仅接收
a=sendonly                    # 仅发送
a=sendrecv                    # 收发双向（默认）
a=inactive                    # 非活跃
```

---

### 媒体级描述

#### m= (Media)

**语法**: `m=<media> <port> <proto> <fmt> ...`

**字段说明**:
- `media`: 媒体类型（audio、video、text、application）
- `port`: 传输端口号（9 表示使用从属端口）
- `proto`: 传输协议（RTP/AVP、RTP/SAVPF、UDP、TCP 等）
- `fmt`: 媒体格式列表（ Payload Type Numbers）

**示例**:
```sdp
m=audio 5000 RTP/AVP 0 8 101              # G.711u, G.711A, 电话事件
m=video 6000 RTP/SAVPF 96 97 98           # H.264, VP8, VP9（带加密）
m=application 5000 RTP/AVP 100            # 数据通道
```

#### a=rtpmap: (RTP Map)

**语法**: `a=rtpmap:<payload type> <encoding name>/<clock rate>[/<channels>]`

**说明**: 将 Payload Type 映射到具体的编解码器

**字段说明**:
- `payload type`: 0-127 的数字
- `encoding name`: 编解码器名称（如 PCMU、PCMA、opus、H264）
- `clock rate`: 采样率（8000、16000、48000 等）
- `channels`: 声道数（可选，默认 1）

**示例**:
```sdp
a=rtpmap:0 PCMU/8000
a=rtpmap:8 PCMA/8000
a=rtpmap:96 opus/48000/2                   # Opus 立体声
a=rtpmap:97 H264/90000
a=rtpmap:98 VP8/90000
```

#### a=fmtp: (Format Parameters)

**语法**: `a=fmtp:<format> <format specific parameters>`

**说明**: 编解码器的具体参数配置

**示例**:
```sdp
# 电话事件（DTMF）
a=fmtp:101 0-15

# Opus 参数
a=fmtp:96 minptime=10;useinbandfec=1

# H264 参数
a=fmtp:97 profile-level-id=42e01f;packetization-mode=1

# VP8 参数
a=fmtp:98 max-fs=3600;max-fr=30
```

#### a=ptime: (Packet Time)

**语法**: `a=ptime:<packet time>`

**说明**: 媒体包的时长（毫秒）

**示例**:
```sdp
a=ptime:20                     # 每个 RTP 包包含 20ms 的音频
```

#### a=maxptime: (Maximum Packet Time)

**语法**: `a=maxptime:<maximum packet time>`

**说明**: 媒体包的最大时长

**示例**:
```sdp
a=maxptime:150
```

---

## 常见 SDP 属性详解

### 方向控制属性

```sdp
a=sendrecv                    # 收发双向（默认）
a=recvonly                    # 仅接收（如直播观众）
a=sendonly                    # 仅发送（如直播主播）
a=inactive                    # 非活跃（暂停媒体流）
```

### RTP/RTCP 复用相关

```sdp
a=rtcp-mux                    # RTP/RTCP 端口复用
a=rtcp:9                      # RTCP 端口偏移
a=rtcp-mux-only               # 强制使用复用
```

> 📖 详见：[SDP 中的 RTP 与 RTCP](voip/sip/rtp-rtcp-in-sdp/)

### 安全相关

```sdp
a=crypto:1 AES_CM_128_HMAC_SHA1_80 inline:VUVKd21zVWRGRTVUZWhoZAAAAAAAAAAAA
a=fingerprint:sha-256 4A:7B:3C:5D:6E:7F:8A:9B:0C:1D:2E:3F:4A:5B:6C:7D:8E:9F:0A:1B:2C:3D:4E:5F:6A:7B:8C:9D:0E:1F:2A:3B:4C:5D
a=setup:actpass               # DTLS 角色：active、passive、actpass
```

### 网络相关

```sdp
a=candidate:1 1 UDP 2130706431 192.168.1.100 5000 typ host
a=candidate:2 1 UDP 16777215 203.0.13.5 6000 typ srflx raddr 192.168.1.100 rport 5000
a=candidate:3 1 UDP 16777215 203.0.13.6 7000 typ relay raddr 0.0.0.0 rport 0
a=ice-ufrag:REDACTED
a=ice-pwd:REDACTED
a=ice-options:trickle
```

### 媒体质量相关

```sdp
a=rtx:96                      # 重传 Payload Type
a=fmtp:96 apt=97              # 关联到主 Payload Type 97
```

---

## 完整 SDP 示例

### 简单音频会话（SIP）

```sdp
v=0
o=alice 2890844526 2890844527 IN IP4 192.168.1.100
s=-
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

### WebRTC 音视频会话

```sdp
v=0
o=- 123456789 123456789 IN IP4 203.0.13.5
s=-
t=0 0

# 音频流
m=audio 58114 RTP/SAVPF 111 103 104 9 0 8 106 105 13 126
c=IN IP4 203.0.13.5
a=rtcp:58115 IN IP4 203.0.13.5
a=candidate:0 1 UDP 2130706431 192.168.1.100 54412 typ host
a=candidate:1 1 UDP 1694498815 203.0.13.5 54412 typ srflx raddr 192.168.1.100 rport 54412
a=ice-ufrag:REDACTED
a=ice-pwd:REDACTED
a=ice-options:trickle
a=fingerprint:sha-256 4A:7B:3C:5D:6E:7F:8A:9B:0C:1D:2E:3F:4A:5B:6C:7D:8E:9F:0A:1B:2C:3D:4E:5F:6A:7B:8C:9D:0E:1F:2A:3B:4C:5D
a=setup:actpass
a=mid:audio
a=sendrecv
a=rtcp-mux
a=rtpmap:111 opus/48000/2
a=fmtp:111 minptime=10;useinbandfec=1
a=rtpmap:103 ISAC/16000
a=rtpmap:104 ISAC/32000
a=rtpmap:9 G722/8000
a=rtpmap:0 PCMU/8000
a=rtpmap:8 PCMA/8000
a=rtpmap:106 CN/32000
a=rtpmap:105 CN/16000
a=rtpmap:13 CN/8000
a=rtpmap:126 telephone-event/8000
a=maxptime:60
a=ssrc:3374472726 cname:y7+yD9K24/CVLF1d
a=ssrc:3374472726 msid:Zg4ZyDBMgKMUMNHZkYLHKbGRBVXfLqLlIZYH a0
a=ssrc:3374472726 mslabel:Zg4ZyDBMgKMUMNHZkYLHKbGRBVXfLqLlIZYH
a=ssrc:3374472726 label:Zg4ZyDBMgKMUMNHZkYLHKbGRBVXfLqLlIZYH a0

# 视频流
m=video 58116 RTP/SAVPF 96 97 98 99 100 101 102
c=IN IP4 203.0.13.5
a=rtcp:58117 IN IP4 203.0.13.5
a=candidate:0 1 UDP 2130706431 192.168.1.100 54412 typ host
a=candidate:1 1 UDP 1694498815 203.0.13.5 54412 typ srflx raddr 192.168.1.100 rport 54412
a=ice-ufrag:REDACTED
a=ice-pwd:REDACTED
a=ice-options:trickle
a=fingerprint:sha-256 4A:7B:3C:5D:6E:7F:8A:9B:0C:1D:2E:3F:4A:5B:6C:7D:8E:9F:0A:1B:2C:3D:4E:5F:6A:7B:8C:9D:0E:1F:2A:3B:4C:5D
a=setup:actpass
a=mid:video
a=sendrecv
a=rtcp-mux
a=rtpmap:96 VP8/90000
a=rtpmap:97 rtx/90000
a=fmtp:97 apt=96
a=rtpmap:98 VP9/90000
a=rtpmap:99 rtx/90000
a=fmtp:99 apt=98
a=rtpmap:100 H264/90000
a=fmtp:100 level-asymmetry-allowed=1;packetization-mode=1;profile-level-id=42001f
a=rtpmap:101 rtx/90000
a=fmtp:101 apt=100
a=rtpmap:102 red/90000
a=rtx:96 97 98 100
a=fmtp:96 max-fs=12288;max-fr=60
a=ssrc-group:FID 3374472728 3374472729
a=ssrc:3374472728 cname:y7+yD9K24/CVLF1d
a=ssrc:3374472728 msid:Zg4ZyDBMgKMUMNHZkYLHKbGRBVXfLqLlIZYH v0
a=ssrc:3374472728 mslabel:Zg4ZyDBMgKMUMNHZkYLHKbGRBVXfLqLlIZYH
a=ssrc:3374472728 label:Zg4ZyDBMgKMUMNHZkYLHKbGRBVXfLqLlIZYH v0
a=ssrc:3374472729 cname:y7+yD9K24/CVLF1d
a=ssrc:3374472729 msid:Zg4ZyDBMgKMUMNHZkYLHKbGRBVXfLqLlIZYH v0
a=ssrc:3374472729 mslabel:Zg4ZyDBMgKMUMNHZkYLHKbGRBVXfLqLlIZYH
a=ssrc:3374472729 label:Zg4ZyDBMgKMUMNHZkYLHKbGRBVXfLqLlIZYH v0
```

---

## Offer-Answer 模型

SDP 使用 **Offer-Answer 模型**进行参数协商：

### 协商流程

```
Alice                          Bob
 |                              |
 |  INVITE (SDP Offer) -------> |
 |                              |
 |                              | 1. 解析 Offer
 |                              | 2. 选择匹配的编解码器
 |                              | 3. 生成 Answer
 |                              |
 | <----- 200 OK (SDP Answer) -- |
 |                              |
 |  ACK ----------------------> |
 |                              |
 |  <----- 媒体流开始 --------> |
```

### 协商规则

1. **Payload Type 匹配**: Answer 中必须包含 Offer 中的部分 Payload Type
2. **共同编解码器**: 双方必须支持至少一种共同的编解码器
3. **参数对齐**: 采样率、声道数等必须匹配
4. **方向协商**:
   - Offer: `sendrecv` + Answer: `sendrecv` = 双向
   - Offer: `sendonly` + Answer: `recvonly` = 单向（直播场景）

---

## 调试与分析

### 解析 SDP 工具

**在线工具**:
- [SDP Anteater](https://sdpanteater.appspot.com/) - SDP 验证和分析
- [SDP Debug](https://test-webrtc.herokuapp.com/) - WebRTC SDP 调试

**命令行工具**:
```bash
# 美化 SDP 格式
cat message.sdp | tr '\r' '\n' | grep -v '^$'

# 提取特定字段
grep '^m=' message.sdp           # 媒体行
grep '^a=rtpmap:' message.sdp    # 编解码器映射

# 检查支持的编解码器
grep '^a=rtpmap:' message.sdp | cut -d: -f2 | cut -d/ -f1
```

### Wireshark 分析

```wireshark
# 过滤 SDP 包
sdp

# 查看 SDP 内容
# 右键 -> Protocol Preferences -> Show SDP descriptions as
```

---

## 常见问题

### Q1: Payload Type 的静态和动态分配有何区别？

**答**:
- **静态 PT (0-95)**: IANA 标准分配的，含义固定
  - 0: PCMU/8000
  - 8: PCMA/8000
  - 9: G722/8000
- **动态 PT (96-127)**: 需要通过 `a=rtpmap:` 声明具体含义

### Q2: 为什么同一个编解码器在不同会话中 PT 不同？

**答**: 动态 PT 仅在当前会话中有效，不同会话可以独立分配。例如：
- 会话 A 中：96 = Opus
- 会话 B 中：97 = Opus
- 通过 `a=rtpmap:` 确定

### Q3: SDP 中的 c= 和 m= 行中的端口是什么关系？

**答**:
- `c=` 提供 IP 地址
- `m=` 包含端口号
- 完整地址 = `c=` 的 IP + `m=` 的端口

---

## 相关 RFC

- [RFC 4566](https://tools.ietf.org/html/rfc4566) - SDP: Session Description Protocol
- [RFC 8866](https://tools.ietf.org/html/rfc8866) - SDP: Session Description Protocol (更新版)
- [RFC 3264](https://tools.ietf.org/html/rfc3264) - An Offer/Answer Model with SDP
- [RFC 8854](https://tools.ietf.org/html/rfc8854) - Negotiating Multiplexed RTP in SDP
- [RFC 8866](https://tools.ietf.org/html/rfc8866) - SDP: Session Description Protocol

---

## 参考文档

- [WebRTC 协议栈详解](voip/sip/webrtc-protocols/) - SDP 在 WebRTC 中的应用
- [SDP 中的 RTP 与 RTCP](voip/sip/rtp-rtcp-in-sdp/) - RTP/RTCP 端口协商
- [RFC 4566 官方文档](https://tools.ietf.org/html/rfc4566)
