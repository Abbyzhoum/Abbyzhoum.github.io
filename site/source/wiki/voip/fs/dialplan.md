---
title: Dialplan 拨号计划
date: '2026-03-03 18:03:21'
permalink: voip/fs/dialplan/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - Dialplan
updated: '2026-03-03 18:03:21'
collection: {profile: wiki, id: voip}
---

# Dialplan 拨号计划

## 🔥 执行顺序

### 呼叫状态流转

![dialplan](/voip/images/dialplan.png)

```
NEW → INIT → ROUTING → EXECUTE → HANGUP → REPORTING → DESTROY
```

### 通道状态详解

| 状态 | 说明 | 日志标识 |
|------|------|---------|
| **CS_NEW** | 新建通道，呼叫刚创建 | `new session` |
| **CS_INIT** | 初始化，设置基本参数 | `init` |
| **CS_ROUTING** | 路由决策，匹配 dialplan 规则 | `routing` |
| **CS_EXECUTE** | 执行 dialplan 动作 | `EXECUTE` |
| **CS_RINGING** | 振铃中 | `RINGING` |
| **CS_CONSUME_MEDIA** | 早期媒体（回铃音） | `EARLY` |
| **CS_EXCHANGE_MEDIA** | 通话中 | `ACTIVE` |
| **CS_HANGUP** | 挂断 | `HANGUP` |
| **CS_REPORTING** | 生成报告 | - |
| **CS_DESTROY** | 销毁通道 | `DESTROY` |

### 完整日志流程

```
new channel
    ↓
init
    ↓
routing (dialplan 规则匹配)
    ↓
EXECUTE (执行 dialplan 动作)
    ↓
RINGING → EARLY → ACTIVE
    ↓
HANGUP → NORMAL_UNSPECIFIED
    ↓
DESTROY
```

---

## 📁 配置目录结构

![conf](/voip/images/conf.png)

```
conf/
├── vars.xml              # 全局变量定义
├── switch.xml            # 主配置文件（总入口）
├── autoload_configs/     # 自动加载模块配置
│   └── modules.conf.xml  # 模块加载列表
├── dialplan/             # 拨号计划（核心）
│   ├── default.xml       # 内部呼叫路由
│   └── public.xml        # 外部来话路由
├── directory/            # 用户目录
│   └── default/          # 默认用户配置
├── sip_profiles/         # SIP 协议配置
│   ├── internal.xml      # 内部 SIP (5060)
│   └── external.xml      # 外部 SIP (5080)
├── ivr_menus/            # IVR 菜单
├── lang/                 # 多语言支持
│   ├── en/               # 英语
│   └── fr/               # 法语
└── jingle_profiles/      # Google Talk
```

---

## 🎯 Dialplan 结构

### 基本语法

```xml
<include>
  <extension name="分机号">
    <condition field="目标字段" expression="正则表达式">
      <action application="应用" data="参数"/>
    </condition>
  </extension>
</include>
```

### 示例

```xml
<!-- dialplan/default.xml -->
<include>
  <!-- 分机互拨 -->
  <extension name="internal">
    <condition field="destination_number" expression="^(10\d{2})$">
      <action application="answer"/>
      <action application="bridge" data="user/$1"/>
    </condition>
  </extension>

  <!-- 外呼 -->
  <extension name="outbound">
    <condition field="destination_number" expression="^9(\d+)$">
      <action application="bridge" data="sofia/gateway/gw-name/$1"/>
    </condition>
  </extension>

  <!-- 播放语音 -->
  <extension name="play_audio">
    <condition field="destination_number" expression="^5000$">
      <action application="answer"/>
      <action application="playback" data="misc/welcome.wav"/>
      <action application="hangup"/>
    </condition>
  </extension>
</include>
```

---

## 🔧 常用应用

| 应用 | 功能 | 示例 |
|------|------|------|
| `answer` | 接听 | `<action application="answer"/>` |
| `bridge` | 桥接 | `<action application="bridge" data="user/1001"/>` |
| `playback` | 播放语音 | `<action application="playback" data="file.wav"/>` |
| `hangup` | 挂断 | `<action application="hangup"/>` |
| `set` | 设置变量 | `<action application="set" data="var=value"/>` |
| `transfer` | 转移 | `<action application="transfer" data="1001"/>` |
| `sleep` | 等待 | `<action application="sleep" data="1000"/>` |

---

## 🧪 测试正则表达式

```bash
# 在 fs_cli 中测试
regex 1001|^(10\d{2})$

# 输出: true 表示匹配成功
# 输出: false 表示匹配失败

# 测试多个
regex 912345678|^9(\d+)$
regex 5000|^5000$
```

---

## 📚 相关文档

- [SIP 消息类型](../../sip/sip-messages.md)
- [SIP 组件](../../sip/sip-components.md)
