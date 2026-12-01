---
title: 408 Request Timeout-网关信令不通
date: '2026-03-31 13:41:12'
permalink: voip/opensips/故障排查/408-Request-Timeout-网关信令不通/
categories:
  - VoIP
  - OpenSIPS
tags:
  - SIP
  - OpenSIPS
  - 故障排查
updated: '2026-03-31 13:41:12'
collection: {profile: wiki, id: voip}
---


## 问题描述

收到 INFO 请求后返回 `408 Request Timeout`，说明线路对接的网关信令不通。

## 错误现象

### 信令流程图

```
┌─────────────┐                     ┌─────────────┐
│  OpenSIPS   │                     │  下游网关    │
└──────┬──────┘                     └──────┬──────┘
       │                                   │
       │ ──────────────────────────────>   │
       │           INFO                    │
       │                                   │
       │ <──────────────────────────────   │
       │           408 Timeout             │
       │                                   │
       │          ❌ 超时无响应            │
```

### 关键特征

| 特征 | 说明 |
|-----|------|
| 响应码 | 408 Request Timeout |
| 触发方法 | INFO |
| 问题定位 | 线路对接的网关 |
| 问题性质 | 信令不通 |

## 原因分析

### 408 超时的常见场景

1. **网络连通性问题**
   - 防火墙阻断
   - 路由不可达
   - 端口未开放

2. **网关服务问题**
   - 网关服务宕机
   - 网关负载过高
   - 网关处理异常

3. **配置问题**
   - IP地址配置错误
   - 端口配置不匹配
   - 传输协议不一致（TCP/UDP）

### INFO 方法的作用

INFO 方法用于在通话过程中传递会话中信息（如 DTMF、话单同步等），如果 INFO 超时，可能导致：
- DTMF 无法传递
- 计费信息丢失
- 通话质量监控失效

## 排查步骤

### 1. 网络连通性检查

```bash
# Ping 测试
ping <下游网关IP>

# 端口连通性测试
telnet <下游网关IP> 5060
# 或
nc -zv <下游网关IP> 5060

# 路由追踪
traceroute <下游网关IP>
```

### 2. OpenSIPS 日志检查

```bash
# 查看实时日志
tail -f /var/log/opensips.log

# 搜索 408 错误
grep "408" /var/log/opensips.log

# 查看特定呼叫的日志
grep "<Call-ID>" /var/log/opensips.log
```

### 3. 抓包分析

```bash
# 抓取 SIP 包
tcpdump -i any -n host <下游网关IP> and port 5060 -s 0 -w 408_timeout.pcap

# 实时查看
tcpdump -i any -n host <下游网关IP> and port 5060 -A

# 分析 INFO 请求和响应时间
```

### 4. 网关侧检查

**需要线路侧配合排查：**

```bash
# 检查网关服务状态
systemctl status <gateway-service>

# 检查网关日志
tail -f /var/log/<gateway>/error.log

# 检查防火墙规则
iptables -L -n | grep 5060
```

## 解决方案

### 线路侧需要排查的内容

| 检查项 | 检查方法 | 预期结果 |
|-------|---------|---------|
| 网关服务状态 | systemctl status | 服务运行中 |
| 监听端口 | netstat -tulnp \| grep 5060 | 5060端口在监听 |
| 防火墙 | iptables -L -n | 允许SIP端口 |
| 网关日志 | 查看错误日志 | 无异常报错 |
| 负载情况 | top/htop | CPU/内存正常 |

### OpenSIPS 侧配置优化

```bash
# 调整超时时间
# modparam("tm", "fr_inv_timer", 90)
# modparam("tm", "fr_timer", 30)

# 启用 DNS 缓存
modparam("usrloc", "db_mode", 0)
```

## 预防措施

### 1. 监控告警

```bash
# 设置 SIP 超时监控
# 当 408 错误超过阈值时触发告警
```

### 2. 健康检查

```bash
# 定期 ping 网关
# 定期检查端口连通性
```

### 3. 容错配置

```bash
# 配置备用网关
# 启用自动故障切换
```

## 相关知识

### SIP 408 响应码

- **定义**：Request Timeout，服务器无法在预期时间内收到请求的最终响应
- **常见原因**：网络延迟、目标设备无响应、中间设备故障

### INFO 方法

- **用途**：传递会话中信息（DTMF、计费等）
- **特点**：不改变会话状态
- **要求**：需要在建立的对话中发送

## 参考资料

- [RFC 3261 - SIP: 408 Request Timeout](https://datatracker.ietf.org/doc/html/rfc3261#section-21.4.9)
- [RFC 6086 - INFO Method](https://datatracker.ietf.org/doc/html/rfc6086)
