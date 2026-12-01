---
title: fs_cli连接问题
date: '2026-01-29 10:25:08'
permalink: voip/fs/故障排查/fs-cli连接问题/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - 故障排查
updated: '2026-01-29 10:25:08'
collection: {profile: wiki, id: voip}
---

# fs_cli 连接问题排查

## 📋 问题现象

### 错误信息

**执行 `fs_cli` 命令时报错**:

```bash
./fs_cli -p ClueCon
[ERROR] fs_cli.c:1691 main() Error Connecting []
Usage: ./fs_cli [-H <host>] [-P <port>] [-p <secret>] [-d <level>] [-x command] [-t <timeout_ms>] [profile]
```

### 关键特征

- ❌ **Error Connecting**: 连接 FreeSWITCH 服务器失败
- ❌ **Usage 提示**: 显示命令使用方法
- ✅ **fs_cli 文件存在**: 命令可以执行
- ✅ **FreeSWITCH 正在运行**: 服务状态正常

---

## 🔍 问题根源

### 为什么无法连接？

**常见原因**:

| 原因 | 说明 | 解决方案 |
|------|------|----------|
| **端口不匹配** | event_socket 端口已修改，但使用默认端口 | 使用 `-P` 指定正确端口 |
| **密码错误** | event_socket 密码已修改，但使用默认密码 | 使用 `-p` 指定正确密码 |
| **host 错误** | 连接到错误的 IP 地址 | 使用 `-H` 指定正确 IP |
| **服务未启动** | event_socket 模块未加载 | 启动 mod_event_socket |
| **防火墙阻止** | 防火墙阻止 ESL 端口 | 开放防火墙端口 |

### 默认配置

**FreeSWITCH 默认 ESL 配置**:

```xml
<!-- event_socket.conf.xml -->
<configuration name="event_socket.conf" description="Socket Client">
  <settings>
    <!-- 默认监听 IP -->
    <param name="listen-ip" value="0.0.0.0"/>

    <!-- 默认端口 -->
    <param name="listen-port" value="8021"/>

    <!-- 默认密码 -->
    <param name="password" value="ClueCon"/>
  </settings>
</configuration>
```

---

## ✅ 解决步骤

### 步骤 1: 确认错误原因

**查看完整错误信息**:

```bash
# 使用默认连接
/usr/local/freeswitch/bin/fs_cli

# 输出:
# [ERROR] fs_cli.c:1691 main() Error Connecting []
# Usage: ./fs_cli [-H <host>] [-P <port>] [-p <secret>] ...
```

**错误分析**:
- `Error Connecting []`: 方括号内为空，说明连接参数不正确
- **可能原因**: 端口错误、密码错误或 host 错误

---

### 步骤 2: 检查 event_socket 配置

**查看 ESL 配置文件**:

```bash
# 配置文件位置
cat /usr/local/freeswitch/conf/autoload_configs/event_socket.conf.xml
```

**配置文件示例**:

```xml
<configuration name="event_socket.conf" description="Socket Client">
  <settings>
    <!-- ==================== 监听配置 ==================== -->
    <!-- 监听 IP 地址（0.0.0.0 表示监听所有接口）-->
    <param name="listen-ip" value="0.0.0.0"/>

    <!-- 监听端口（默认 8021，可能已修改）-->
    <param name="listen-port" value="8021"/>

    <!-- 连接密码（默认 ClueCon，可能已修改）-->
    <param name="password" value="ClueCon"/>

    <!-- ==================== 安全配置 ==================== -->
    <!-- 允许的 ACL（访问控制列表）-->
    <param name="apply-inbound-acl" value="lan"/>

    <!-- 禁止 ACL 失败的连接 -->
    <!-- <param name="acl-failed-on-connection-refuse" value="true"/> -->

    <!-- ==================== 高级配置 ==================== -->
    <!-- SSL/TLS 支持（可选）-->
    <!-- <param name="ssl-enable" value="true"/> -->
    <!-- <param name="ssl-bind-params" value="transport=tls"/> -->
    <!-- <param name="ssl-cert-file" value="/usr/local/freeswitch/certs/agent.pem"/> -->
  </settings>
</configuration>
```

**关键配置说明**:

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `listen-ip` | `0.0.0.0` | 监听所有网络接口 |
| `listen-port` | `8021` | ESL 端口 |
| `password` | `ClueCon` | 连接密码 |

⚠️ **注意**: 如果你修改了这些配置，需要使用新值连接。

---

### 步骤 3: 使用正确的参数连接

**基本语法**:

```bash
/usr/local/freeswitch/bin/fs_cli [options]

# 参数说明:
# -H <host>     : FreeSWITCH 服务器 IP（默认 127.0.0.1）
# -P <port>     : ESL 端口（默认 8021）
# -p <secret>   : 连接密码（默认 ClueCon）
# -d <level>    : 日志级别（0-7）
# -x <command>  : 执行单条命令后退出
# -t <timeout>  : 超时时间（毫秒）
```

**示例 1: 使用自定义端口和密码**

```bash
# 场景：端口改为 5，密码改为 newPassword
/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword

# 连接成功后进入 fs_cli 交互界面:
# freeswitch@internal> _
```

**示例 2: 指定 host 连接**

```bash
# 连接到远程 FreeSWITCH 服务器
/usr/local/freeswitch/bin/fs_cli -H 192.168.1.100 -P 8021 -p ClueCon

# 或使用主机名
/usr/local/freeswitch/bin/fs_cli -H freeswitch.example.com -P 8021 -p ClueCon
```

**示例 3: 执行单条命令**

```bash
# 不进入交互模式，直接执行命令后退出
/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword -x "status"

# 输出 FreeSWITCH 状态后退出
/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword -x "show channels"

# 执行多条命令（使用分号分隔）
/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword -x "reloadxml;sofia status"
```

**示例 4: 设置超时时间**

```bash
# 设置 5000ms 超时
/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword -t 5000

# 如果 5 秒内未连接成功，自动退出
```

---

### 步骤 4: 验证连接成功

**检查是否成功进入 fs_cli**:

```bash
/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword

# 成功连接后会显示:
# freeswitch@internal> _

# 现在可以执行命令:
freeswitch@internal> status
freeswitch@internal> show channels
freeswitch@internal> reloadxml

# 退出 fs_cli
freeswitch@internal> /exit
# 或按 Ctrl+D
```

**测试常用命令**:

```bash
# 查看状态
status

# 查看版本
version

# 查看注册分机
sofia status profile internal reg

# 查看通话通道
show channels

# 重载配置
reloadxml

# 退出
/exit
```

---

### 步骤 5: 创建便捷连接脚本

**创建简化连接脚本**:

```bash
# 创建脚本
vim /usr/local/bin/fs

# 添加以下内容:
#!/bin/bash
# FreeSWITCH CLI 便捷连接脚本
# 使用自定义端口和密码

/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword "$@"

# 保存并退出
```

**设置执行权限**:

```bash
# 添加执行权限
chmod +x /usr/local/bin/fs

# 现在可以直接使用简短命令
fs

# 或执行命令
fs -x "status"
```

---

### 步骤 6: 检查 event_socket 模块

**确认 mod_event_socket 已加载**:

```bash
# 方法 1: 检查模块是否加载
/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword -x "module_exists mod_event_socket"

# 输出: true (已加载) 或 false (未加载)

# 方法 2: 查看所有已加载的模块
/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword -x "show modules" | grep event_socket

# 输出: event_socket,socket
```

**如果模块未加载，手动加载**:

```bash
# 加载模块
/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword -x "load mod_event_socket"

# 输出: +OK

# 或在 fs_cli 中加载
freeswitch@internal> load mod_event_socket
```

**确认模块自动加载**:

```bash
# 检查 modules.conf.xml
cat /usr/local/freeswitch/conf/autoload_configs/modules.conf.xml | grep event_socket

# 确保有这一行:
# <load module="mod_event_socket"/>
```

---

### 步骤 7: 检查端口监听

**检查 ESL 端口是否监听**:

```bash
# 方法 1: 使用 netstat
netstat -tuln | grep 8021

# 或检查自定义端口
netstat -tuln | grep 5

# 预期输出:
# tcp  0  0  0.0.0.0:5  0.0.0.0:*  LISTEN

# 方法 2: 使用 ss
ss -tuln | grep 8021

# 方法 3: 使用 lsof
lsof -i :8021

# 预期输出:
# freeswitch 1234 root  6u  IPv4 12345  TCP *:8021 (LISTEN)
```

**如果端口未监听**:

```bash
# 1. 检查 event_socket 配置
cat /usr/local/freeswitch/conf/autoload_configs/event_socket.conf.xml

# 2. 重载 event_socket 模块
/usr/local/freeswitch/bin/fs_cli -P 5 -p newPassword -x "reload mod_event_socket"

# 3. 或重启 FreeSWITCH
systemctl restart freeswitch

# 4. 再次检查端口
netstat -tuln | grep 8021
```

---

### 步骤 8: 检查防火墙

**检查防火墙规则**:

```bash
# 方法 1: 检查 iptables
sudo iptables -L -n | grep 8021

# 方法 2: 检查 firewalld
sudo firewall-cmd --list-ports | grep 8021

# 方法 3: 检查 ufw
sudo ufw status | grep 8021
```

**添加防火墙规则**:

```bash
# 方法 1: 使用 iptables
sudo iptables -I INPUT -p tcp --dport 8021 -j ACCEPT
sudo service iptables save

# 方法 2: 使用 firewalld
sudo firewall-cmd --permanent --add-port=8021/tcp
sudo firewall-cmd --reload

# 方法 3: 使用 ufw
sudo ufw allow 8021/tcp
```

**测试端口连通性**:

```bash
# 使用 telnet 测试
telnet 127.0.0.1 8021

# 使用 nc 测试
nc -zv 127.0.0.1 8021

# 预期输出:
# Connection to 127.0.0.1 8021 port [tcp/*] succeeded!
```

---

## 🚨 常见问题

### 问题 1: 忘记密码

**现象**: 修改密码后忘记新密码

**解决方案**:

```bash
# 1. 编辑 event_socket 配置文件
vim /usr/local/freeswitch/conf/autoload_configs/event_socket.conf.xml

# 2. 查看或修改密码
<param name="password" value="your_password"/>

# 3. 保存并重载配置
/usr/local/freeswitch/bin/fs_cli -x "reloadxml"
/usr/local/freeswitch/bin/fs_cli -x "reload mod_event_socket"

# 4. 如果仍然无法连接，重启 FreeSWITCH
systemctl restart freeswitch

# 5. 使用新密码连接
/usr/local/freeswitch/bin/fs_cli -p your_password
```

---

### 问题 2: 连接超时

**现象**: 连接请求超时

**排查步骤**:

```bash
# 1. 检查 FreeSWITCH 是否运行
systemctl status freeswitch

# 2. 检查端口是否监听
netstat -tuln | grep 8021

# 3. 检查防火墙
sudo iptables -L -n | grep 8021

# 4. 测试端口连通性
telnet 127.0.0.1 8021

# 5. 增加超时时间
/usr/local/freeswitch/bin/fs_cli -t 10000

# 6. 检查网络连接
ping 127.0.0.1
```

---

### 问题 3: 权限被拒绝

**现象**: `Permission denied` 错误

**解决方案**:

```bash
# 1. 检查 fs_cli 文件权限
ls -l /usr/local/freeswitch/bin/fs_cli

# 2. 添加执行权限
chmod +x /usr/local/freeswitch/bin/fs_cli

# 3. 使用 root 或 freeswitch 用户
sudo /usr/local/freeswitch/bin/fs_cli

# 或
su - freeswitch -c "/usr/local/freeswitch/bin/fs_cli"
```

---

### 问题 4: 连接后立即断开

**现象**: 连接成功但立即断开

**排查步骤**:

```bash
# 1. 检查 ACL 配置
cat /usr/local/freeswitch/conf/autoload_configs/event_socket.conf.xml | grep acl

# 2. 检查 acl.conf.xml
cat /usr/local/freeswitch/conf/autoload_configs/acl.conf.xml

# 3. 确认你的 IP 在允许列表中
# <list name="lan" default="deny">
#   <node type="allow" cidr="192.168.1.0/24"/>
# </list>

# 4. 临时禁用 ACL 限制测试
# 注释掉 apply-inbound-acl
<!-- <param name="apply-inbound-acl" value="lan"/> -->

# 5. 重载配置
/usr/local/freeswitch/bin/fs_cli -x "reloadxml"
```

---

### 问题 5: 多个 FreeSWITCH 实例

**现象**: 服务器上运行多个 FreeSWITCH 实例

**解决方案**:

```bash
# 1. 查找所有监听 8021 端口的进程
ps aux | grep freeswitch

# 2. 查看每个实例使用的端口
netstat -tuln | grep freeswitch

# 3. 连接到特定实例
# 实例 1: 端口 8021
/usr/local/freeswitch/bin/fs_cli -P 8021 -p password1

# 实例 2: 端口 8022
/usr/local/freeswitch/bin/fs_cli -P 8022 -p password2

# 4. 或使用完整路径
/usr/local/freeswitch1/bin/fs_cli -P 8021 -p password1
/usr/local/freeswitch2/bin/fs_cli -P 8022 -p password2
```

---

## 🔧 高级配置

### 配置 SSL/TLS 加密连接

**启用 event_socket 的 SSL/TLS**:

```xml
<!-- event_socket.conf.xml -->
<configuration name="event_socket.conf" description="Socket Client">
  <settings>
    <!-- 启用 SSL -->
    <param name="ssl-enable" value="true"/>

    <!-- SSL 绑定参数 -->
    <param name="ssl-bind-params" value="transport=tls"/>

    <!-- SSL 证书文件 -->
    <param name="ssl-cert-file" value="/usr/local/freeswitch/certs/agent.pem"/>
    <param name="ssl-key-file" value="/usr/local/freeswitch/certs/agent.key"/>
    <param name="ssl-version" value="tlsv1.2"/>

    <!-- 端口和密码 -->
    <param name="listen-port" value="8022"/>
    <param name="password" value="ClueCon"/>
  </settings>
</configuration>
```

**使用 SSL 连接**:

```bash
# 注意: fs_cli 原生不支持 SSL，需要使用 stunnel 或其他 SSL 隧道工具

# 方法 1: 使用 stunnel
# 配置 stunnel 客户端
vim /etc/stunnel/fs_cli.conf

# 添加以下内容:
# [fs_cli]
# client = yes
# accept = 127.0.0.1:8023
# connect = freeswitch.server.com:8022

# 启动 stunnel
stunnel /etc/stunnel/fs_cli.conf

# 连接到本地 stunnel 端口
/usr/local/freeswitch/bin/fs_cli -P 8023 -p ClueCon

# 方法 2: 使用 socat
socat - openssl:freeswitch.server.com:8022
```

---

### 配置访问控制列表 (ACL)

**限制特定 IP 可以连接**:

```xml
<!-- acl.conf.xml -->
<configuration name="acl.conf" description="Access Lists">
  <lists>
    <!-- 允许的管理网络 -->
    <list name="management" default="deny">
      <node type="allow" cidr="192.168.1.0/24"/>
      <node type="allow" cidr="192.168.0.0/16"/>
      <node type="allow" cidr="127.0.0.1/32"/>
    </list>
  </lists>
</configuration>
```

**在 event_socket.conf.xml 中应用 ACL**:

```xml
<!-- event_socket.conf.xml -->
<configuration name="event_socket.conf" description="Socket Client">
  <settings>
    <!-- 应用 ACL -->
    <param name="apply-inbound-acl" value="management"/>

    <!-- ACL 失败时拒绝连接 -->
    <param name="acl-failed-on-connection-refuse" value="true"/>

    <!-- 其他配置 -->
    <param name="listen-ip" value="0.0.0.0"/>
    <param name="listen-port" value="8021"/>
    <param name="password" value="ClueCon"/>
  </settings>
</configuration>
```

**重载 ACL 配置**:

```bash
# 重载 ACL
/usr/local/freeswitch/bin/fs_cli -x "reloadacl"

# 重载 event_socket
/usr/local/freeswitch/bin/fs_cli -x "reload mod_event_socket"
```

---

## 📋 快速诊断流程图

```
fs_cli 连接失败
  |
  ├─ 步骤 1: 检查错误信息
  |   └─ Error Connecting [] → 参数错误
  |
  ├─ 步骤 2: 检查 event_socket 配置
  |   └─ cat event_socket.conf.xml
  |       ├─ 记录端口
  |       └─ 记录密码
  |
  ├─ 步骤 3: 使用正确参数连接
  |   └─ fs_cli -P <port> -p <password>
  |
  ├─ 步骤 4: 检查模块加载
  |   └─ module_exists mod_event_socket
  |       ├─ 未加载 → load mod_event_socket
  |       └─ 已加载 → 继续
  |
  ├─ 步骤 5: 检查端口监听
  |   └─ netstat -tuln | grep <port>
  |       ├─ 未监听 → reload mod_event_socket
  |       └─ 已监听 → 继续
  |
  ├─ 步骤 6: 检查防火墙
  |   └─ iptables -L -n | grep <port>
  |       ├─ 阻止 → 添加防火墙规则
  |       └─ 允许 → 继续
  |
  ├─ 步骤 7: 测试端口连通性
  |   └─ telnet 127.0.0.1 <port>
  |
  └─ 验证修复
      └─ 成功进入 fs_cli
```

---

## 📚 相关文档

- [修改配置未生效](voip/fs/故障排查/修改配置未生效/) - XML 配置加载机制详解
- [FS 启动有报错](voip/fs/故障排查/fs-启动有报错/) - FreeSWITCH 启动错误排查
- [Event Socket Library (ESL)](https://freeswitch.org/confluence/display/FREESWITCH/ESL) - 官方 ESL 文档

---

## 💡 最佳实践

1. **安全配置**: 修改默认密码 `ClueCon`
2. **使用脚本**: 创建便捷连接脚本简化操作
3. **限制访问**: 配置 ACL 限制管理 IP
4. **启用日志**: 设置适当的日志级别便于调试
5. **定期备份**: 备份 event_socket.conf.xml 配置文件
6. **监控连接**: 使用监控系统检测 ESL 连接状态

---

## 🎯 常用命令速查

```bash
# === 基本连接 ===
fs_cli                                 # 使用默认参数连接
fs_cli -P 8021 -p ClueCon             # 指定端口和密码
fs_cli -H 192.168.1.100 -P 8021      # 连接到远程服务器

# === 执行命令 ===
fs_cli -x "status"                    # 执行单条命令
fs_cli -x "show channels"             # 查看通话通道
fs_cli -x "reloadxml"                 # 重载配置

# === 检查模块 ===
fs_cli -x "module_exists mod_event_socket"  # 检查模块
fs_cli -x "show modules" | grep event_socket  # 查看模块

# === 检查端口 ===
netstat -tuln | grep 8021             # 检查端口监听
lsof -i :8021                         # 查看占用端口的进程
telnet 127.0.0.1 8021                 # 测试端口连通性

# === 防火墙 ===
sudo iptables -L -n | grep 8021       # 检查防火墙规则
sudo iptables -I INPUT -p tcp --dport 8021 -j ACCEPT  # 添加规则
```

---

**文档版本**: v1.0
**最后更新**: 2026-01-29
**维护者**: FreeSWITCH 运维团队
