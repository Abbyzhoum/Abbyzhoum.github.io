---
title: Dispatcher 灰度流量路由异常
date: '2026-05-19 14:31:21'
permalink: voip/opensips/故障排查/dispatcher-gray-traffic-routing/
categories:
  - VoIP
  - OpenSIPS
tags:
  - SIP
  - OpenSIPS
  - Dispatcher
  - 故障排查
  - opensips
  - dispatcher
  - 灰度
  - 缓存
  - ds_reload
updated: '2026-05-19 14:31:21'
collection: {profile: wiki, id: voip}
---

# Dispatcher 灰度流量路由异常

## 问题现象

非灰度租户（test.example.internal）的呼叫被路由到灰度机器 192.168.15.52:18627。

---

## 根因

Edge 节点 OpenSIPS 内存缓存中 dispatcher destination attributes 未及时更新：
- DB 中 `attr` 已更新为 `Core-Gray`
- Edge 节点内存仍使用旧值 `Core`
- 灰度判断逻辑依赖 `attr` 字段，导致路由错误

---

## 排查过程

**1. 查看 ds_list 发现异常**

```bash
docker exec -it 9e7f274e8f64 opensipsctl fifo ds_list
```

SET:: 1 中 192.168.15.52 的 `attr` 显示为 `Core`，应为 `Core-Gray`。

**2. 执行 ds_reload**

```bash
opensipsctl fifo ds_reload
```

**3. 验证修复**

192.168.15.52 移至 SET:: 10，`attr` 正确显示为 `Core-Gray`。

---

## 关键日志

**修复前** - 192.168.15.52 的 `attr` 错误显示为 `Core`：

```
SET:: 1
    URI:: sip:192.168.15.52:18627 state=Active first_hit_counter=156
        attr:: Core    ← ❌ 错误
```

**修复后** - 正确显示为 `Core-Gray`：

```
SET:: 10
    URI:: sip:192.168.15.52:18627 state=Active first_hit_counter=0
        attr:: Core-Gray    ← ✅ 正确
```

---

## 解决方案

```bash
opensipsctl fifo ds_reload
opensipsctl fifo ds_list  # 验证
```

---

## 预防措施

修改 dispatcher 配置后必须执行 `ds_reload` 或重启服务。

---

## 关键命令

| 命令 | 用途 |
|------|------|
| `opensipsctl fifo ds_list` | 查看所有 dispatcher destinations |
| `opensipsctl fifo ds_reload` | 从数据库重新加载 dispatcher 配置 |
| `opensipsctl fifo ds_set_state` | 动态修改 destination 状态 |

---
