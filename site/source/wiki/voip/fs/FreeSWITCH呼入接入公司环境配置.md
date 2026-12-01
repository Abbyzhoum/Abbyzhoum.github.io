---
title: FreeSWITCH呼入接入公司环境配置
date: '2026-03-03 17:15:25'
permalink: voip/fs/FreeSWITCH呼入接入公司环境配置/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - FreeSWITCH
  - 环境搭建
updated: '2026-03-03 17:15:25'
collection: {profile: wiki, id: voip}
---


## 前景说明

由于 FreeSWITCH 中的外呼分机需要注册，注册这一步骤就需要校验账号以及账号认证，而呼入的号码经过 FreeSWITCH 则不需要认证（auth），所以可以把外呼的号码接入公司环境的 edge-thunk，本地环境可以拨打公司环境的分机，出报表话单。

---

## 配置步骤

### 步骤 1: 创建 h2.xml

在 `sip_profiles/external` 文件夹下新建一个文件 `h2.xml`：

```xml
<!-- 文件位置: /usr/local/freeswitch/conf/sip_profiles/external/h2.xml -->
<include>
    <gateway name="gw-to-h2">
        <!-- 不加这个 打出去的电话FROM永远是网关名 -->
        <param name="caller-id-in-from" value="true"/>
        <param name="username" value="abby-gateway"/>
        <!-- edge-thunk 的地址 -->
        <param name="realm" value="192.168.254.54:18627"/>
        <param name="register" value="false"/>
    </gateway>
</include>
```

**配置说明**:
- `gw-to-h2`: 网关名称，用于标识到 h2 的连接
- `caller-id-in-from`: 设置为 true，让主叫号码显示正确
- `realm`: edge-thunk 服务器地址和端口
- `register`: false 表示不需要注册（呼入场景）

---

### 步骤 2: 修改 public.xml

在 dialplan 下的 `public.xml` 新增一个规则：

```xml
<!-- 文件位置: /usr/local/freeswitch/conf/dialplan/public.xml -->
<!-- 在 <context name="public"> 中添加以下 extension -->
<extension name="call-to-h2" continue="false">
  <condition field="destination_number" expression="^(8\d+)$">
    <!-- 匹配以 8 开头的号码 -->
    <action application="set" data="origination_uuid=${create_uuid()}"/>
    <action application="bridge" data="sofia/gateway/gw-to-h2/$1"/>
  </condition>
</extension>
```

**配置说明**:
- `continue="false"`: 匹配后不再继续匹配其他规则
- `^(8\d+)$`: 正则表达式，匹配以 8 开头的数字
- `sofia/gateway/gw-to-h2/$1`: 通过网关呼叫，$1 是匹配到的号码

---

### 步骤 3: 修改分机配置

如果你本地注册的分机是 1001，需要在 `directory --> default` 下对应的分机文件修改 `user-context` 为 `public`，因为默认的是 `internal`，`internal` 走的是 dialplan 中的 `default.xml`。

**分机文件位置**: `/usr/local/freeswitch/conf/directory/default/1001.xml`

**修改前**:
```xml
<variable name="user-context" value="internal"/>
```

**修改后**:
```xml
<variable name="user-context" value="public"/>
```

**说明**:
- `internal`: 走 `dialplan/default.xml`，用于外呼
- `public`: 走 `dialplan/public.xml`，用于呼入（不需要认证）

---

### 步骤 4: 运营管理平台配置

修改完成之后还需要在运营管理平台上配置。

#### 4.1 网关设置

在网关设置页面中加一个你本地机器的 IP 地址。

**配置示例**:
- 网关名称: 自定义（如 local-gateway）
- IP 地址: 本地机器 IP
- 端口: 5060
- 其他配置按需设置

![Pasted image 20260128171825](/voip/images/Pasted%20image%2020260128171825.png)

---

#### 4.2 信任 IP 设置

信任 IP 中加两个，一个是 LAN，一个是 Domains，对应的 IP 地址。

**配置示例**:
- **LAN 类型**:
  - 类型: LAN
  - IP: 本地机器 IP 地址

- **Domains 类型**:
  - 类型: Domains
  - IP: 本地机器 IP 地址
  - 域名: 本地域名（如 local.company.com）

![Pasted image 20260128171832](/voip/images/Pasted%20image%2020260128171832.png)

---

#### 4.3 中继呼入设置

中继呼入设置页面加一个租户对应的进线号码。

**配置示例**:
- 租户: 选择对应租户
- 进线号码: 添加进线号码（如 40001234567）
- 路由策略: 根据需要配置
- 录音: 启用/禁用
- 话单: 启用

![Pasted image 20260128171838](/voip/images/Pasted%20image%2020260128171838.png)

---

## 测试验证

以上配置完成之后：

1. **公司环境**: 登录一个进线号码对应的坐席
2. **本地环境**: 本地分机注册好（如 1001）
3. **测试呼叫**: 本地分机拨打进线号码

**预期结果**:
- ✅ 本地分机可以拨打进线号码
- ✅ 公司坐席振铃
- ✅ 接通后双向通话正常
- ✅ 产生话单记录

---

## 常用命令

```bash
# 重载 XML 配置
fs_cli -x "reloadxml"

# 查看分机 context
fs_cli -x "user_exists 1001"

# 查看网关状态
fs_cli -x "sofia status gateway gw-to-h2"

# 查看活动通道
fs_cli -x "show channels"
```

---

## 注意事项

1. **分机 Context**: 确保本地分机的 `user-context` 改为 `public`
2. **网关配置**: realm 地址要正确填写 edge-thunk 的地址和端口
3. **信任 IP**: LAN 和 Domains 两个类型都要配置
4. **进线号码**: 确保在运营管理平台正确配置
5. **配置重载**: 修改配置后记得执行 `reloadxml`

---

## 相关文档

- [SIP 组件详解](voip/sip/sip-components/)
- [SIP Dialog 与 Transaction](voip/sip/sip-dialog-transaction/)
- [Playback 放音秒挂问题](voip/fs/故障排查/playback放音秒挂问题/)
