---
title: 外呼480-Temporarily-Unavailable
date: '2026-05-19 15:13:30'
permalink: voip/opensips/故障排查/外呼480-Temporarily-Unavailable/
categories:
  - VoIP
  - OpenSIPS
tags:
  - SIP
  - OpenSIPS
  - 故障排查
updated: '2026-05-19 15:13:30'
collection: {profile: wiki, id: voip}
---

## 🚨 问题现象

外呼时直接收到 480 响应，呼叫失败。
480 如果是线路返回的，说明是被线路拦截了，需要看主被叫传参是否正确

![480 Temporarily Unavailable](/voip/images/480-temporarily-unavailable.png)

---

## 🔍 问题分析

### 错误含义

**480 Temporarily Unavailable** 是 SIP 标准响应码，表示：

- 被叫用户暂时不可用
- 被叫终端离线、未注册或忙碌
- 主叫方的 INVITE 请求未能正确传递到被叫

### 区分 480 来源

| 来源 | 特征 | 处理方式 |
|------|------|----------|
| 线路返回 | 主被叫传参可能不正确 | 检查主被叫号码格式 |
| FreeSWITCH | 日志显示内存不足 | 清空内存或重启服务 |

### 问题原因

根据抓包分析，此案例中是<font color="red">**主叫号码没有发送过去**</font>导致的：

```
┌─────────┐                ┌─────────┐                ┌─────────┐
│ 主叫    │                │ FS/OpenSIPS │           │ 被叫    │
└─────────┘                └─────────┘                └─────────┘
     │                           │                           │
     │──── INVITE ───────────────>│                           │
     │                           │                           │
     │                           │  ⚠️ 未转发到被叫            │
     │                           │                           │
     │<────── 480 ────────────────│                           │
     │   (Temporarily Unavailable)│                           │
```

---

## 🛠️ 排查步骤

### 1. 检查路由配置

确认 FreeSWITCH/OpenSIPS 的拨号计划配置是否正确：

```bash
# FreeSWITCH 查看拨号计划
fs_cli -x "dialplan_lookup <被叫号码>"

# 查看路由匹配情况
fs_cli -x "dialplan_dump"
```

### 2. 检查网关状态

确认外呼网关是否正常：

```bash
# FreeSWITCH 查看网关状态
fs_cli -x "sofia status gateway"

# 查看特定网关
fs_cli -x "sofia status gateway <网关名称>"
```

### 3. 抓包分析

使用 tcpdump 抓包确认消息流向：

```bash
# 抓取 SIP 流量（5060 端口）
tcpdump -i any -n -s 0 port 5060 -vvv

# 抓包保存到文件
tcpdump -i any -n -s 0 port 5060 -w /tmp/sip_capture.pcap
```

### 4. 查看详细日志

```bash
# FreeSWITCH 开启详细日志
fs_cli -x "console loglevel 7"

# 实时查看日志
tail -f /usr/local/freeswitch/log/freeswitch.log | grep 480
```

---

## 💡 常见原因与解决方案

### 原因一：网关未注册

**现象**: 外呼网关状态显示 `NOREG` 或 `FAILED`

**解决方案**:

```bash
# 检查网关配置
vim /usr/local/freeswitch/conf/sip_profiles/external/<网关名>.xml

# 检查注册信息
<param name="register" value="true"/>
<param name="username" value="账号"/>
<param name="password" value="密码"/>

# 重启网关
fs_cli -x "sofia profile external restart reloadxml"
```

### 原因二：路由规则不匹配

**现象**: 拨号计划中没有匹配的路由规则

**解决方案**:

```xml
<!-- 检查 dialplan 配置 -->
<extension name="外呼路由">
  <condition field="destination_number" expression="^(\d+)$">
    <action application="bridge" data="sofia/gateway/<网关名>/$1"/>
  </condition>
</extension>
```

### 原因三：被叫号码格式错误

**现象**: 号码前缀或格式不正确

**解决方案**:

```xml
<!-- 添加号码前缀处理 -->
<action application="bridge" data="sofia/gateway/<网关名>/0${destination_number}"/>
```

### 原因四：网关限制

**现象**: 运营商网关限制了主叫号码或呼叫权限

**解决方案**:

```xml
<!-- 设置正确的主叫号码 -->
<action application="export" data="sip_h_X-Calling-Party-ID=<主叫号码>"/>
<action application="set" data="effective_caller_id_number=<主叫号码>"/>
```

### 原因五：FreeSWITCH 内存不足

**现象**: FreeSWITCH 返回 `480 Temporarily Unavailable`，查看日志发现内存不足

**诊断**:

```bash
# 查看 FreeSWITCH 日志
tail -f /usr/local/freeswitch/log/freeswitch.log

# 检查系统内存
free -h

# 查看 FreeSWITCH 进程内存占用
ps aux | grep freeswitch
```

**解决方案**:

```bash
# 清理系统内存
sync && echo 3 > /proc/sys/vm/drop_caches

# 或重启 FreeSWITCH 服务
fs_cli -x "shutdown restart"
```

---

## 📊 SIP 响应码对照

| 响应码 | 含义 | 说明 |
|--------|------|------|
| 480 | Temporarily Unavailable | 暂时不可用 |
| 486 | Busy Here | 用户忙 |
| 487 | Request Terminated | 请求已终止 |
| 404 | Not Found | 用户不存在 |
| 403 | Forbidden | 禁止访问 |
| 408 | Request Timeout | 请求超时 |
| 500 | Server Internal Error | 服务器内部错误 |
| 503 | Service Unavailable | 服务不可用 |

---

## 🔗 相关文档

- [499 Edge Send Timeout](voip/opensips/故障排查/499-Edge-Send-Timeout/)
- [fs-cli 命令行](voip/fs/fs-cli命令行/)
- [FreeSWITCH 模块架构](voip/fs/FreeSWITCH模块架构/)
- [故障排查](../fs/故障排查/)
