---
title: XML配置注释问题处理
date: '2026-03-03 17:39:39'
permalink: voip/fs/XML配置注释问题处理/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - XML
  - 环境搭建
updated: '2026-03-03 17:39:39'
collection: {profile: wiki, id: voip}
---

# XML 配置注释问题

## 🔥 核心问题

XML 注释**不能嵌套**，而 `X-PRE-PROCESS` 本身包含注释语法，直接注释会导致解析错误。

```xml
<!-- ❌ 错误：XML 注释嵌套 -->
<!--
<X-PRE-PROCESS cmd="include" data="vars.xml"/>
-->
```

---

## ✅ 解决方案

**破坏标签名称**，使其不再被识别：

| 方法 | 示例 | 说明 |
|------|------|------|
| 添加前缀 | `＜xX-PRE-PROCESS .../＞` | 多余的 x |
| 删除连字符 | `＜XPRE-PROCESS .../＞` | 破坏关键字 |
| 添加标记 | `＜DISABLED-X-PRE-PROCESS .../＞` | 明确禁用 |

---

## 🎯 X-PRE-PROCESS 指令

**预处理指令**：FreeSWITCH 在加载阶段对其执行简单文本替换。通过 X-PRE-PROCESS 设置的变量称为全局变量，它们在 FreeSWITCH 运行期间持续有效。

```xml
<!-- 设置变量 -->
<X-PRE-PROCESS cmd="set" data="var=value"/>

<!-- 包含文件 -->
<X-PRE-PROCESS cmd="include" data="path/*.xml"/>

<!-- 执行命令 -->
<X-PRE-PROCESS cmd="exec" data="var=command"/>
```

---

## 🔧 变量系统

| 变量类型 | 定义方式 | 使用语法 | 更新后生效 | 作用域 |
|---------|---------|---------|-----------|--------|
| **全局变量** | `<X-PRE-PROCESS cmd="set" data="var=value"/>` | `$${var}` | `reloadxml` | 整个 FreeSWITCH 实例 |
| **局部变量** | `<action application="set" data="var=value"/>` | `${var}` | 立即生效 | 仅当前呼叫/会话 |

```xml
<!-- vars.xml - 定义全局变量 -->
<X-PRE-PROCESS cmd="set" data="local_ip=192.168.232.225"/>

<!-- sip_profiles/internal.xml - 引用全局变量 -->
<param name="sip-ip" value="$${local_ip}"/>
<!-- XML 加载时替换为 192.168.232.225，之后固定不变 -->

<!-- dialplan/default.xml - 使用局部变量 -->
<extension name="test">
  <condition field="destination_number" expression="^1000$">
    <!-- 每次呼叫动态计算当前时间 -->
    <action application="set" data="call_time=${strftime(%H:%M:%S)}"/>
    <action application="log" data="INFO 呼叫时间: ${call_time}"/>
  </condition>
</extension>
```

### 关键区别

- **全局变量** (`$${var}`)：XML 加载时替换为固定值，之后不变
- **局部变量** (`${var}`)：运行时动态求值，每次可能不同

---

## 💡 最佳实践

```xml
<!-- 临时禁用配置 -->
＜X-PRE-PROCESS cmd="set" data="feature_enabled=false"/＞
＜TODO-X-PRE-PROCESS cmd="include" data="beta.xml"/＞
＜V2-X-PRE-PROCESS cmd="set" data="api_url=v2.api.com"/＞
```

---

## 🚨 常见错误

```xml
<!-- ❌ 错误：混用变量语法 -->
<action application="set" data="$${var}=value"/>

<!-- ❌ 错误：在 dialplan 中定义 X-PRE-PROCESS -->
<X-PRE-PROCESS cmd="set" data="var=value"/>

<!-- ✅ 正确：全局变量在 vars.xml -->
<X-PRE-PROCESS cmd="set" data="var=value"/>

<!-- ✅ 正确：局部变量在 dialplan -->
<action application="set" data="local_var=value"/>
```

---

## 🔍 调试命令

```bash
# 查看全局变量
fs_cli -x "global_getvar"
fs_cli -x "global_getvar var_name"

# 验证 XML 语法
xmllint --noout /usr/local/freeswitch/conf/vars.xml

# 查看解析结果
cat /usr/local/freeswitch/log/freeswitch.xml.fsxml
```

---

## 📚 快速参考

```xml
<!-- 禁用 X-PRE-PROCESS -->
＜X-PRE-PROCESS cmd="include" data="vars.xml"/＞

<!-- 全局变量 -->
<X-PRE-PROCESS cmd="set" data="var=value"/>
$${var}

<!-- 局部变量 -->
<action application="set" data="var=value"/>
${var}
```

---

**相关**: [修改配置未生效](voip/fs/故障排查/修改配置未生效/)
