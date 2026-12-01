---
title: 模拟呼入无userData排查
date: '2026-08-25 14:08:57'
permalink: voip/project/jsbc/故障排查/模拟呼入无userData排查/
categories:
  - VoIP
  - JSBC
tags:
  - JSBC
  - 故障排查
updated: '2026-08-25 14:08:57'
collection: {profile: wiki, id: voip}
---

# 模拟呼入无 userData（trunkName）问题排查

## 问题现象

IVR 流程中收不到 `userData` 字段（里面携带 trunkName 等信息）。需要从 IVR → CMS → core（SIP INVITE）逐级排查 trunkName 在哪一层丢了。

## 前置说明：trunkName 的传递链路

```
OMC 配置中继呼入 → 外部经中继呼入 → core 发 INVITE 给 CMS/IVR
     (X-trunk-name)                → CMS 解析后传 IVR → IVR 收到 userData(trunkName)
```

**`X-trunk-name` 自定义头只在两种场景下存在：呼出、中继呼入。**
所以模拟呼入测试时，必须走「中继呼入」路由到 IVR 流程，trunkName 才会带上；普通模拟呼入（不经中继）不会有这个头，IVR 没有 userData 属于正常现象。

## 排查步骤

### 步骤 1：确认 IVR 侧是否收到 userData

在 IVR 流程入口打印 / 断点查看收到的参数：

- 有 `userData`（含 trunkName）→ 传递链路正常，问题在 IVR 流程自身的取值逻辑
- 没有 `userData` → 继续步骤 2

![jsbc-invoke-userdata](/voip/images/jsbc-invoke-userdata.jpg)

### 步骤 2：查 CMS 服务里的 trunkName

CMS 收到 core 的 INVITE 后解析出 trunkName。查 CMS 侧该通话的 trunkName：

- trunkName **非 null** → CMS 解析正常，问题在 CMS → IVR 传参环节
- trunkName **为 null** → core 发过来的 INVITE 没带（或没解析到）中继名，继续步骤 3

![jsbc-cms-trunkname](/voip/images/jsbc-cms-trunkname.jpg)

### 步骤 3：抓包看 core 的 INVITE 是否携带 X-trunk-name

在 core 上抓 SIP 包（sngrep / tcpdump），看发给 CMS 的 INVITE 有没有 `X-trunk-name` 头：

![jsbc-core-x-trunk-name](/voip/images/jsbc-core-x-trunk-name.jpg)

- **有 `X-trunk-name`** → core 正常，回头查 CMS 解析逻辑为什么没取出该头
- **没有 `X-trunk-name`** → 说明这通呼叫不是中继呼入场景。core 只在**呼出**或**中继呼入**时才会加这个头。模拟测试需按下节配置

## 根因：模拟呼入必须配置中继呼入

模拟呼入如果直接打到分机 / 直接进 IVR，不属于中继呼入，core 的 INVITE 不会携带 `X-trunk-name`，CMS 的 trunkName 为 null，IVR 自然没有 `userData`。

正确做法：在 **OMC 上配置中继呼入**，通过中继呼入号路由到 IVR 流程，这样 INVITE 才会携带 trunk-name，整条链路（core → CMS → IVR）都有值。

## 验证

1. OMC 配置好中继呼入 → IVR 流程后，从中继侧发起呼入
2. 抓包确认 INVITE 带 `X-trunk-name`
3. CMS 侧查 trunkName 非 null
4. IVR 流程收到 `userData` 且 trunkName 正确

## 相关文档

- [jsbc 部署](voip/project/jsbc/jsbc-部署/)
- [jsbc 新增监控](voip/project/jsbc/jsbc-新增监控/)
