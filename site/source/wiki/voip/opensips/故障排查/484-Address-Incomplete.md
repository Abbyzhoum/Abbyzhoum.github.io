---
title: 484-Address-Incomplete
date: '2026-05-19 15:18:24'
permalink: voip/opensips/故障排查/484-Address-Incomplete/
categories:
  - VoIP
  - OpenSIPS
tags:
  - SIP
  - OpenSIPS
  - 故障排查
  - sip
  - "484"
  - address-incomplete
  - 号码格式
  - q850
  - rfc3261
updated: '2026-05-19 15:18:24'
collection: {profile: wiki, id: voip}
---

## 问题现象

INVITE 请求收到 `484 Address Incomplete` 响应，或 Q.850 原因码显示 `Cause No. 28 - invalid number format (address incomplete)`。

---

## 根因

被叫方号码格式无效或不完整，无法联系到被叫方。

---

## 错误码说明

### SIP 484 Address Incomplete

[RFC 3261 - Section 21.4.22](https://www.ietf.org/rfc/rfc3261.txt) 定义：Request-URI 不完整，服务器无法根据该地址路由请求。

### Q.850 Cause 28

`Invalid number format (address incomplete)`：被叫方号码不是有效格式或不完整。

---

## 常见原因

### 原因一：被叫号码前缀缺失

**案例**：被叫号码前少了一位 0

| 正确格式 | 错误格式 |
|----------|----------|
| 0 0551xxxx | 0551xxxx |

**说明**：部分区号需要加 0（如 0551），具体取决于被叫号码规则。

### 原因二：号码长度不足

拨号未完成，号码位数不够。

### 原因三：号码格式不匹配

运营商要求的号码格式与发送格式不一致。

---

## 解决方案

### 方案一：检查并修正号码前缀

确保被叫号码符合运营商要求的格式：

```bash
# 检查 INVITE 中的 Request-URI
INVITE sip:0551xxxx@domain.com SIP/2.0
```

### 方案二：配置号码转换规则

在 OpenSIPS 或 FreeSWITCH 中添加号码前缀处理：

```opensips
# OpenSIPS 示例：自动添加 0 前缀
if ($rU =~ "^0551") {
    $rU = "0" + $rU;
}
```

```xml
<!-- FreeSWITCH 示例 -->
<action application="set" data="effective_caller_id_number=0${destination_number}"/>
```

---

## 关键日志示例

```
SIP/2.0 484 Address Incomplete
```

或

```
Reason: Q.850;cause=28;text="Invalid number format (address incomplete)"
```

---

## 参考文档

### RFC 标准

- [RFC 3261 - SIP: Session Initiation Protocol](https://www.ietf.org/rfc/rfc3261.txt) — §21.4.22 定义 484 响应码

### Q.850 标准

- [Q.850 - Cause 28](https://www.cisco.com/c/en/us/support/docs/voice/voice-quality/18977-q850-reference.html) — Invalid number format

### 相关文档

- [外呼480-Temporarily-Unavailable](voip/opensips/故障排查/外呼480-Temporarily-Unavailable/)
- [402-No-Trunk-Group](voip/opensips/402-no-trunk-group/)

---
