---
title: "say 放音报错：Can't find language zh"
date: '2026-01-29 10:02:50'
permalink: voip/fs/say-放音报错：Can-t-find-language-zh/
categories:
  - VoIP
  - FreeSWITCH
tags:
updated: '2026-01-29 10:02:50'
collection: {profile: wiki, id: voip}
---

# FreeSWITCH say 模块中文语言配置错误排查

## 📋 问题描述

### 错误信息

```
[ERR] switch_xml.c:3326 Can't find language zh
```

### 现象

在使用 FreeSWITCH 的 `say` 应用播放中文语音时出现语言找不到的错误。

**测试命令**:
```bash
fs_cli -x "originate user/1002 &say('zh number pronounced 1234')"
```

**预期行为**: 播放中文数字语音 "1234"
**实际行为**: 报错 `Can't find language zh`

---

## 🔍 问题分析

### 根本原因

FreeSWITCH 无法找到中文（zh）语言配置，主要原因是：
1. ❌ 缺少 `/usr/local/freeswitch/conf/lang/zh/` 目录
2. ❌ 缺少 `zh.xml` 语言配置文件
3. ❌ `mod_say_zh` 模块引用的路径不存在
4. ❌ 默认语言未设置为中文

### 涉及的文件和目录

```
/usr/local/freeswitch/
├── conf/
│   ├── lang/
│   │   ├── en/              # 英文语言目录 ✅
│   │   └── zh/              # 中文语言目录 ❌ (需要创建)
│   ├── vars.xml             # 全局变量配置
│   └── autoload_configs/
│       └── modules.conf.xml # 模块加载配置
└── mod/
    └── mod_say_zh.so        # 中文 say 模块
```

---

## ✅ 解决步骤

### 步骤 1: 检查语言目录是否存在

```bash
# 检查 lang 目录结构
ls -la /usr/local/freeswitch/conf/lang/

# 预期输出:
# drwxr-xr-x  ... en
# drwxr-xr-x  ... zh  (可能不存在)

# 检查 zh 目录是否存在
test -d /usr/local/freeswitch/conf/lang/zh && echo "存在" || echo "不存在"
```

---

### 步骤 2: 创建中文语言目录

```bash
# 创建 zh 目录
sudo mkdir -p /usr/local/freeswitch/conf/lang/zh

# 复制 en 目录作为模板
sudo cp -r /usr/local/freeswitch/conf/lang/en /usr/local/freeswitch/conf/lang/zh

# 进入 zh 目录
cd /usr/local/freeswitch/conf/lang/zh

# 重命名配置文件
sudo mv en.xml zh.xml

# 验证
ls -la /usr/local/freeswitch/conf/lang/zh/
```

**预期输出**:
```
drwxr-xr-x  2 root root 4096 Jan 28 18:00 .
drwxr-xr-x  3 root root 4096 Jan 28 18:00 ..
-rw-r--r--  1 root root 1500 Jan 28 18:00 zh.xml
drwxr-xr-x  4 root root 4096 Jan 28 18:00 demo
drwxr-xr-x  2 root root 4096 Jan 28 18:00 dir
drwxr-xr-x  2 root root 4096 Jan 28 18:00 ivr
drwxr-xr-x  2 root root 4096 Jan 28 18:00 vm
```

---

### 步骤 3: 编辑 zh.xml 配置文件

**文件路径**: `/usr/local/freeswitch/conf/lang/zh/zh.xml`

```bash
# 编辑配置文件
sudo vim /usr/local/freeswitch/conf/lang/zh/zh.xml
```

#### 3.1 配置内容

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!-- =======================================================
     FreeSWITCH 中文语言配置文件
     Language: zh (Chinese)
     Say Module: mod_say_zh
     ======================================================= -->
<include>
  <!--
      语言配置说明:
      - name: 语言代码 (zh = 中文)
      - say-module: 使用的 say 模块
      - sound-prefix: 语音文件路径前缀
      - tts-engine: TTS 引擎 (可选)
      - tts-voice: TTS 语音 (可选)
  -->
  <language name="zh"
            say-module="zh"
            sound-prefix="$${sounds_dir}"
            tts-engine="cepstral"
            tts-voice="callie">

    <!-- ==================== 短语和宏定义 ==================== -->
    <phrases>
      <macros>
        <!-- 包含 demo 目录下的宏定义 -->
        <X-PRE-PROCESS cmd="include" data="demo/*.xml"/>

        <!-- 包含语音邮件相关的宏 -->
        <X-PRE-PROCESS cmd="include" data="vm/sounds.xml"/>

        <!-- 包含目录相关的宏 -->
        <X-PRE-PROCESS cmd="include" data="dir/sounds.xml"/>

        <!-- 包含 IVR 相关的宏 -->
        <X-PRE-PROCESS cmd="include" data="ivr/*.xml"/>
      </macros>

      <!-- 包含语音邮件 IVR 定义 -->
      <X-PRE-PROCESS cmd="include" data="vm/voicemail_ivr.xml"/>
    </phrases>

  </language>
</include>
```

#### 3.2 关键配置说明

| 配置项 | 值 | 说明 |
|-------|---|------|
| `name` | `zh` | 语言代码，必须是 `zh` |
| `say-module` | `zh` | 对应的 say 模块名称 `mod_say_zh` |
| `sound-prefix` | `$${sounds_dir}` | 语音文件的基础路径 |
| `tts-engine` | `cepstral` | 文本转语音引擎（可选） |
| `tts-voice` | `callie` | TTS 语音名称（可选） |

⚠️ **注意**:
- `say-module` 必须与加载的模块名匹配
- `sound-prefix` 使用 `$${sounds_dir}` 变量会自动解析
- TTS 相关配置可选，如果不需要 TTS 可以删除

---

### 步骤 4: 设置默认语言

#### 4.1 检查 vars.xml

```bash
# 查看当前默认语言设置
grep "default_language" /usr/local/freeswitch/conf/vars.xml

# 如果没有输出，说明没有配置
```

#### 4.2 编辑 vars.xml

```bash
# 编辑全局变量文件
sudo vim /usr/local/freeswitch/conf/vars.xml
```

#### 4.3 添加默认语言配置

在 `<X-PRE-PROCESS>` 部分添加以下行：

```xml
<!-- =======================================================
     默认语言设置
     ======================================================= -->
<X-PRE-PROCESS cmd="set" data="default_language=zh"/>
<X-PRE-PROCESS cmd="set" data="default_dialect="cn"/>
```

**完整的 vars.xml 示例**:
```xml
<X-PRE-PROCESS cmd="set" data="hold_music=local_stream://moh"/>
<X-PRE-PROCESS cmd="set" data="default_areacode=86"/>
<X-PRE-PROCESS cmd="set" data="default_language=zh"/>        <!-- ⚠️ 新增 -->
<X-PRE-PROCESS cmd="set" data="default_dialect=cn"/>          <!-- ⚠️ 新增 -->
<X-PRE-PROCESS cmd="set" data="international_dial_prefix=011"/>
```

---

### 步骤 5: 重载配置

```bash
# 进入 fs_cli
fs_cli

# 重载 XML 配置
reloadxml

# 重载 mod_say_zh 模块
reload mod_say_zh

# 退出 fs_cli
/exit
```

或者使用单行命令：

```bash
fs_cli -x "reloadxml"
fs_cli -x "reload mod_say_zh"
```

---

## ✅ 验证修复

### 验证 1: 检查语言目录

```bash
# 确认 zh 目录存在
ls -la /usr/local/freeswitch/conf/lang/ | grep zh

# 预期输出:
# drwxr-xr-x  ... zh

# 确认 zh.xml 存在
ls -la /usr/local/freeswitch/conf/lang/zh/zh.xml

# 预期输出:
# -rw-r--r--  ... zh.xml
```

---

### 验证 2: 检查模块加载

```bash
# 检查 mod_say_zh 是否加载
fs_cli -x "module_exists mod_say_zh"

# 预期输出:
# true

# 查看所有已加载的 say 模块
fs_cli -x "show modules" | grep say

# 预期输出应包含:
# mod_say_zh
# mod_say_en
```

---

### 验证 3: 测试 say 播放

#### 测试 1: 数字播放

```bash
# 播放中文数字
fs_cli -x "originate user/1002 &say('zh number pronounced 1234')"

# 预期结果:
# - 分机 1002 振铃
# - 接听后播放 "一二三四" 的中文语音
# - 不再出现 "Can't find language zh" 错误
```

#### 测试 2: 短语播放

```bash
# 播放欢迎语（如果有配置）
fs_cli -x "originate user/1002 &say('zh 您好')"

# 播放日期时间
fs_cli -x "originate user/1002 &say('zh current time is 12点30分')"
```

#### 测试 3: 在 Dialplan 中使用

```xml
<!-- 在 dialplan 中使用中文 say -->
<extension name="play_chinese_number">
  <condition field="destination_number" expression="^1234$">
    <action application="answer"/>
    <action application="set" data="default_language=zh"/>
    <action application="set" data="default_dialect=cn"/>
    <action application="say" data="zh number pronounced 1234"/>
    <action application="hangup"/>
  </condition>
</extension>
```

---

### 验证 4: 查看日志

```bash
# 实时查看日志，确认没有错误
tail -f /usr/local/freeswitch/log/freeswitch.log | grep -E "zh|language|say"

# 测试时应该看到:
# [DEBUG] switch_xml.c: Found language zh
# [NOTICE] mod_say_zh.c: Playing number pronounced in zh
```

---

## 🚨 常见问题排查

### 问题 1: 重载后仍然报错

**现象**:
```
[ERR] switch_xml.c:3326 Can't find language zh
```

**排查步骤**:
```bash
# 1. 确认 zh 目录存在
ls -ld /usr/local/freeswitch/conf/lang/zh

# 2. 确认 zh.xml 文件存在
ls -l /usr/local/freeswitch/conf/lang/zh/zh.xml

# 3. 检查 zh.xml 语法
xmllint --noout /usr/local/freeswitch/conf/lang/zh/zh.xml

# 4. 确认 vars.xml 中有默认语言设置
grep "default_language" /usr/local/freeswitch/conf/vars.xml
```

**解决方案**:
```bash
# 如果目录不存在，重新创建
sudo mkdir -p /usr/local/freeswitch/conf/lang/zh
sudo cp -r /usr/local/freeswitch/conf/lang/en/* /usr/local/freeswitch/conf/lang/zh/
sudo mv /usr/local/freeswitch/conf/lang/zh/en.xml /usr/local/freeswitch/conf/lang/zh/zh.xml

# 再次重载
fs_cli -x "reloadxml"
```

---

### 问题 2: 模块加载失败

**现象**:
```bash
fs_cli -x "module_exists mod_say_zh"
# 输出: false
```

**排查步骤**:
```bash
# 1. 检查模块文件是否存在
ls -l /usr/local/freeswitch/mod/mod_say_zh.so

# 2. 尝试手动加载
fs_cli -x "load mod_say_zh"

# 3. 查看错误信息
tail -50 /usr/local/freeswitch/log/freeswitch.log | grep "mod_say_zh"
```

**解决方案**:
```bash
# 如果模块不存在，需要编译安装
# 或从源码编译 mod_say_zh

# 编译示例（需要源码）
cd /usr/src/freeswitch
make mod_say_zh
make install
```

---

### 问题 3: 权限问题

**现象**:
```
Permission denied accessing /usr/local/freeswitch/conf/lang/zh
```

**排查步骤**:
```bash
# 检查目录权限
ls -ld /usr/local/freeswitch/conf/lang/zh

# 检查文件权限
ls -l /usr/local/freeswitch/conf/lang/zh/zh.xml

# 检查所有者
ls -l /usr/local/freeswitch/conf/lang/zh/ | head -5
```

**解决方案**:
```bash
# 修改所有者为 freeswitch
sudo chown -R freeswitch:freeswitch /usr/local/freeswitch/conf/lang/zh

# 修改权限为 644 (文件) 和 755 (目录)
sudo chmod -R 755 /usr/local/freeswitch/conf/lang/zh
sudo chmod 644 /usr/local/freeswitch/conf/lang/zh/zh.xml
```

---

### 问题 4: 语音文件缺失

**现象**:
```
File not found: /usr/local/freeswitch/sounds/zh/...
```

**排查步骤**:
```bash
# 检查语音文件目录
ls -la /usr/local/freeswitch/sounds/ | grep zh

# 检查 sound-prefix 变量
fs_cli -x "eval \$\${sounds_dir}"
```

**解决方案**:
```bash
# 创建中文语音目录
sudo mkdir -p /usr/local/freeswitch/sounds/zh

# 复制英文语音文件作为模板
sudo cp -r /usr/local/freeswitch/sounds/en/* /usr/local/freeswitch/sounds/zh/

# 或者使用中文 TTS 生成语音文件
# （需要额外的 TTS 引擎配置）
```

---

### 问题 5: 多语言环境冲突

**现象**:
- 中文 say 不工作
- 英文 say 也受影响

**排查步骤**:
```bash
# 检查当前默认语言
fs_cli -x "eval \$\${default_language}"

# 检查所有语言目录
ls -la /usr/local/freeswitch/conf/lang/
```

**解决方案**:
```bash
# 确保每个语言都有独立的目录和配置
# en -> en/en.xml
# zh -> zh/zh.xml
# fr -> fr/fr.xml

# 不要混用语言目录
```

---

## 📚 完整配置示例

### zh.xml 完整配置

```xml
<?xml version="1.0" encoding="UTF-8"?>
<include>
  <language name="zh"
            say-module="zh"
            sound-prefix="$${sounds_dir}"
            tts-engine="cepstral"
            tts-voice="callie">

    <phrases>
      <macros>
        <X-PRE-PROCESS cmd="include" data="demo/*.xml"/>
        <X-PRE-PROCESS cmd="include" data="vm/sounds.xml"/>
        <X-PRE-PROCESS cmd="include" data="dir/sounds.xml"/>
        <X-PRE-PROCESS cmd="include" data="ivr/*.xml"/>
      </macros>
      <X-PRE-PROCESS cmd="include" data="vm/voicemail_ivr.xml"/>
    </phrases>

  </language>
</include>
```

### vars.xml 配置片段

```xml
<!-- 在 vars.xml 的 <X-PRE-PROCESS> 部分添加 -->

<!-- 默认语言设置为中文 -->
<X-PRE-PROCESS cmd="set" data="default_language=zh"/>
<X-PRE-PROCESS cmd="set" data="default_dialect=cn"/>

<!-- 其他语言相关变量 -->
<X-PRE-PROCESS cmd="set" data="sound_prefix=$${sounds_dir}/en/us/callie"/>
<X-PRE-PROCESS cmd="set" data="domain=$${local_ip_v4}"/>
```

### Dialplan 使用示例

```xml
<include>
  <extension name="say_demo">
    <condition field="destination_number" expression="^2000$">
      <action application="answer"/>

      <!-- 设置语言为中文 -->
      <action application="set" data="default_language=zh"/>
      <action application="set" data="default_dialect=cn"/>

      <!-- 播放欢迎语 -->
      <action application="playback" data="misc/welcome.wav"/>

      <!-- say 播放数字 -->
      <action application="say" data="zh number pronounced 1234"/>

      <!-- say 播放人名（需要配置）-->
      <!-- <action application="say" data="zh spell 说名字"/> -->

      <action application="hangup"/>
    </condition>
  </extension>
</include>
```

---

## 📝 配置验证清单

- [ ] **语言目录已创建**
  - [ ] `/usr/local/freeswitch/conf/lang/zh/` 存在
  - [ ] 目录权限正确 (755)
  - [ ] 所有者为 freeswitch

- [ ] **配置文件已创建**
  - [ ] `zh.xml` 文件存在
  - [ ] 内容格式正确（XML 语法无误）
  - [ ] `say-module` 设置为 `zh`

- [ ] **默认语言已设置**
  - [ ] `vars.xml` 中有 `default_language=zh`
  - [ ] `vars.xml` 中有 `default_dialect=cn`
  - [ ] 已执行 `reloadxml`

- [ ] **模块已加载**
  - [ ] `mod_say_zh` 模块存在
  - [ ] 模块已加载 (`module_exists` 返回 true)
  - [ ] 已执行 `reload mod_say_zh`

- [ ] **功能测试通过**
  - [ ] 命令行测试 say 播放成功
  - [ ] Dialplan 中使用正常
  - [ ] 日志无错误信息

---

## 🔗 相关文档

- [FreeSWITCH mod_say 模块](https://freeswitch.org/confluence/display/FREESWITCH/mod_say)
- [FreeSWITCH 语言配置](https://freeswitch.org/confluence/display/FREESWITCH/Language+XML)
- [FreeSWITCH 语音文件管理](https://freeswitch.org/confluence/display/FREESWITCH/Sounds+Configuration)
- [Playback 放音秒挂问题](voip/fs/故障排查/playback放音秒挂问题/)
- [FS 启动报错问题](voip/fs/故障排查/fs-启动有报错/)

---

## 💡 最佳实践

1. **备份原配置**: 在复制 en 目录前备份原配置
2. **逐步测试**: 先测试数字播放，再测试复杂短语
3. **权限管理**: 确保所有文件和目录权限正确
4. **日志监控**: 配置修改后查看日志确认无错误
5. **语音文件**: 准备符合标准的中文语音文件
6. **多语言环境**: 确保不同语言配置不冲突

---

## 🎯 快速命令参考

```bash
# === 目录操作 ===
ls -la /usr/local/freeswitch/conf/lang/                    # 查看语言目录
sudo mkdir -p /usr/local/freeswitch/conf/lang/zh            # 创建中文目录
sudo cp -r /usr/local/freeswitch/conf/lang/en \
            /usr/local/freeswitch/conf/lang/zh              # 复制模板
sudo mv /usr/local/freeswitch/conf/lang/zh/en.xml \
           /usr/local/freeswitch/conf/lang/zh/zh.xml        # 重命名配置

# === 权限修复 ===
sudo chown -R freeswitch:freeswitch /usr/local/freeswitch/conf/lang/zh
sudo chmod -R 755 /usr/local/freeswitch/conf/lang/zh
sudo chmod 644 /usr/local/freeswitch/conf/lang/zh/zh.xml

# === 配置验证 ===
xmllint --noout /usr/local/freeswitch/conf/lang/zh/zh.xml   # XML 语法检查
grep "default_language" /usr/local/freeswitch/conf/vars.xml # 检查默认语言

# === 模块管理 ===
fs_cli -x "module_exists mod_say_zh"                          # 检查模块
fs_cli -x "load mod_say_zh"                                   # 加载模块
fs_cli -x "reload mod_say_zh"                                 # 重载模块

# === 配置重载 ===
fs_cli -x "reloadxml"                                         # 重载 XML 配置

# === 功能测试 ===
fs_cli -x "originate user/1002 &say('zh number pronounced 1234')"  # 测试播放
tail -f /usr/local/freeswitch/log/freeswitch.log | grep -E "zh|language|say"  # 查看日志
```

---

**文档版本**: v2.0
**最后更新**: 2026-01-28
**维护者**: FreeSWITCH 运维团队
