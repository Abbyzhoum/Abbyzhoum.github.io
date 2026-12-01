---
title: 422-Session-Timer-Too-Small
date: '2026-05-19 15:07:20'
permalink: voip/opensips/故障排查/422-Session-Timer-Too-Small/
categories:
  - VoIP
  - OpenSIPS
tags:
  - SIP
  - OpenSIPS
  - 故障排查
  - sip
  - session-expires
  - "422"
  - timer
  - 会话刷新
  - rfc4028
updated: '2026-05-19 15:07:20'
collection: {profile: wiki, id: voip}
---

## 问题现象

INVITE 请求收到 `422 Session Timer Too Small` 响应。

---

## 根因

UAC 发送的 INVITE 中 `Session-Expires` 值低于 UAS 设定的最小会话过期时间（Min-SE）。

---

## Session-Expires 机制

### 相关头字段

| 头字段 | 说明 | 方向 |
|--------|------|------|
| `Session-Expires` | 会话刷新时间，re-INVITE/UPDATE 发送周期 | UAC → UAS |
| `Min-SE` | 会话时钟的最小值 | UAC → UAS |

### 协商流程

```
┌─────────┐                              ┌─────────┐
│   UAC   │                              │   UAS   │
└────┬────┘                              └────┬────┘
     │                                       │
     │ INVITE Session-Expires: 100           │
     │──────────────────────────────────────>│
     │                                       │ 低于服务器最小值
     │                                       │
     │  422 Session Timer Too Small           │
     │  Min-SE: 1800                          │
     │<──────────────────────────────────────│
     │                                       │
     │ INVITE Session-Expires: 1800          │
     │──────────────────────────────────────>│
     │                                       │
     │  200 OK                               │
     │  Require: timer                       │
     │  Session-Expires: 1800;refresher=uac  │
     │<──────────────────────────────────────│
     │                                       │
```

### 200 OK 中的参数

- `Require: timer` — 表示需要会话定时器
- `Session-Expires: 1800;refresher=uac` — 同意 1800 秒，由 UAC 发送 UPDATE

---

## 关键日志示例

### 422 响应

```
SIP/2.0 422 Session Timer Too Small
Min-SE: 1800
Content-Length: 0
```

### 成功协商后的 200 OK

```
SIP/2.0 200 OK
Require: timer
Session-Expires: 1800;refresher=uac
Content-Length: 0
```

---

## 解决方案

### 方案一：调整 UAC 发送的 Session-Expires 值

确保 UAC 发送的值 >= UAS 设定的最小值（通常为 1800 秒）。

### 方案二：检查 UAS 最小值配置

如果 UAS 的 Min-SE 设置过高，可适当降低。

---

## 参考文档

### RFC 标准

- [RFC 4028 - Session Timers in the Session Initiation Protocol (SIP)](https://datatracker.ietf.org/doc/html/rfc4028) — Session-Expires 和 Min-SE 的官方定义

### 相关文档

- [外呼480-Temporarily-Unavailable](voip/opensips/故障排查/外呼480-Temporarily-Unavailable/)
- [402-No-Trunk-Group](voip/opensips/402-no-trunk-group/)
- [499-Edge-Send-Timeout](voip/opensips/故障排查/499-Edge-Send-Timeout/)

---
