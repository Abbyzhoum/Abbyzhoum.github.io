---
title: 485-cr_route_failed-运营商ID重复
date: '2026-03-31 13:52:57'
permalink: voip/opensips/故障排查/485-cr-route-failed-运营商ID重复/
categories:
  - VoIP
  - OpenSIPS
tags:
  - SIP
  - OpenSIPS
  - 故障排查
updated: '2026-03-31 13:52:57'
collection: {profile: wiki, id: voip}
---

## 问题描述

外呼返回 `485 cr_route failed again` 错误，提示没找到对应的中继组。

## 错误现象

### 关键日志

```
ERROR:carrierroute:cr_do_route: desired routing domain doesn't exist, prefix EXAMPLE-PREFIX, carrier 9, domain 6
```

### 错误解析

| 字段 | 值 | 说明 |
|-----|---|------|
| prefix | EXAMPLE-PREFIX | 被叫号码 |
| carrier | 9 | 运营商ID |
| domain | 6 | 路由域ID |

## 排查过程

### 1. 检查运营管理平台配置

- ✅ 中继管理设置 - 正常
- ✅ 路由组设置 - 正常
- ❌ 但仍然出现485错误

### 2. 查看 Core 日志

Core 里找到的中继组是正确的，但报错显示：

```
desired routing domain doesn't exist
```

说明路由域不存在，而不是中继组不存在。

### 3. 检查运营商设置

**发现问题**：
- 同一个 carrier1 的运营商设置了**多个**
- 对应的 ID 是不一样的
- 中继里只设置了 ID 为 **1** 的
- 但 Core 匹配到的是 ID 为 **9** 的

## 根本原因

```
┌─────────────────────────────────────────────────────────┐
│                    运营商设置 (carrier1)                 │
├─────────────┬─────────────┬─────────────────────────────┤
│    ID=1     │    ID=9     │           更多...           │
│  (已配置)   │  (未配置)   │                             │
└─────────────┴─────────────┴─────────────────────────────┘
       ▲                            ▲
       │                            │
    中继配置                     Core匹配
       │                            │
       └────────────────────────────┘
                    │
                    ▼
         ❌ routing domain doesn't exist
```

**问题本质**：运营商 ID 重复，导致路由域配置不一致。

## 解决方案

### 删除重复的运营商配置

1. 进入运营管理平台 → 运营商设置
2. 查找 carrier1 的重复记录
3. 删除 ID 不等于 1 的重复配置
4. 保存并重新加载配置

### 验证修复

```bash
# 重启 OpenSIPS 或重载配置
opensipsctl restart

# 查看日志确认错误消失
tail -f /var/log/opensips.log | grep "cr_route"
```

## 预防措施

### 1. 唯一性约束

在运营管理平台中确保：
- 每个 carrier 名称只有一个对应的 ID
- 避免同名称多配置的情况

### 2. 配置审核

- 新增运营商时检查是否已存在同名配置
- 修改配置前验证 ID 的一致性

## 相关知识

### 485 错误码

- **定义**：Ambiguous/Not Acceptable Here，通常表示路由冲突或配置不一致
- **carrierroute 模块**：OpenSIPS 的运营商路由模块，用于基于运营商的路由选择

### carrier (运营商)

- 运营商 ID 用于标识不同的电信运营商
- 中继组绑定到特定的 carrier ID
- 路由域 (domain) 必须与 carrier ID 匹配

## 参考资料

- [OpenSIPS carrierroute 模块文档](https://www.opensips.org/html/docs/modules/3.4.x/carrierroute.html)
