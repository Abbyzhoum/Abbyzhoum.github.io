---
title: fs 启动有报错
date: '2026-01-29 10:09:46'
permalink: voip/fs/故障排查/fs-启动有报错/
categories:
  - VoIP
  - FreeSWITCH
tags:
  - 故障排查
updated: '2026-01-29 10:09:46'
collection: {profile: wiki, id: voip}
---

# FreeSWITCH 启动报错 - SIP UA 创建失败

## 📋 问题现象

### 错误信息

```
Error Creating SIP UA for profile: internal (sip:mod_sofia@$NULL:5060;transport=udp,tcp) ATTEMPT 3 (RETRY IN 5 SEC)
```

### 关键信息

- **Profile**: internal（SIP 内部 profile）
- **错误**: `$NULL` 域名
- **重试**: 尝试 3 次后失败

---

## 🔍 日志分析

### 完整启动日志

```
2026-01-07 16:27:54.029312 100.00% [DEBUG] mod_event_socket.c:2984 Socket up listening on 0.0.0.0:8014
2026-01-07 16:27:54.030339 100.00% [NOTICE] switch_utils.c:667 Adding 172.0.0.1/32 (allow) [] to list lan
2026-01-07 16:27:54.030343 100.00% [NOTICE] switch_utils.c:667 Adding 172.17.0.0/16 (allow) [] to list lan
2026-01-07 16:27:54.030349 100.00% [NOTICE] switch_utils.c:667 Adding 172.17.0.0/16 (allow) [] to list domains
2026-01-07 16:27:54.032076 100.00% [WARNING] switch_core.c:1643 Cannot locate domain $NULL
2026-01-07 16:27:54.034281 100.00% [INFO] switch_core.c:2553
FreeSWITCH Version 1.10.7-release+git~20250617T113953Z~c31d212e02~64bit (git c31d212 2025-06-17 11:39:53Z 64bit)

FreeSWITCH Started
Max Sessions [1000]
Session Rate [100]
SQL [Enabled]
2026-01-07 16:27:54.038162 100.00% [WARNING] switch_console.c:1056 We've become an orphan, no more console for us.
2026-01-07 16:27:54.038182 100.00% [DEBUG] switch_console.c:1088 Editline thread exiting
2026-01-07 16:27:56.846730 99.67% [ERR] sofia.c:3342 Error Creating SIP UA for profile: internal (sip:mod_sofia@$NULL:5060;transport=udp,tcp) ATTEMPT 2 (RETRY IN 5 SEC)
2026-01-07 16:28:01.846654 99.40% [ERR] sofia.c:3342 Error Creating SIP UA for profile: internal (sip:mod_sofia@$NULL:5060;transport=udp,tcp) ATTEMPT 3 (RETRY IN 5 SEC)
2026-01-07 16:28:01.846654 99.40% [ERR] sofia.c:3353 Error Creating SIP UA for profile: internal (sip:mod_sofia@$NULL:5060;transport=udp,tcp)
The likely causes for this are:
1) Another application is already listening on the specified address.
```

### 日志解读

| 日志行 | 关键信息 | 说明 |
|--------|---------|------|
| `Cannot locate domain $NULL` | ⚠️ **警告** | 域名解析为 `$NULL` |
| `Error Creating SIP UA` | ❌ **错误** | 无法创建 SIP UA |
| `sip:mod_sofia@$NULL:5060` | **问题所在** | 域名是 `$NULL` 而不是实际域名 |

---

## 🔍 问题根源

### 根本原因

**数据库 `t_conf` 表中的 `internal` 数据包含 `$NULL` 值**

正常情况下，`t_conf` 表中应该有类似这样的配置：
```
conf_key = "internal.sip_ip"
conf_value = "实际IP地址"  (如 192.168.1.100)
```

而错误情况下是：
```
conf_key = "internal.sip_ip"
conf_value = "$NULL"     ❌ 错误：值为字符串 "$NULL"
```

### 为什么会出现 $NULL？

1. **配置导入错误**: 导入配置时使用了错误的 SQL
2. **手动配置错误**: 直接在数据库中修改为 `$NULL`
3. **变量替换失败**: 配置文件中的变量没有被正确替换
4. **数据库损坏**: 数据库表数据异常

---

## ✅ 解决步骤

### 步骤 1: 检查 t_conf 表中的 internal 数据

```sql
-- 连接到 FreeSWITCH 数据库
mysql -u freeswitch -p freeswitch

-- 查看 t_conf 表结构
DESC t_conf;

-- 查看 internal 相关的配置
SELECT * FROM t_conf WHERE conf_key LIKE '%internal%';
```

**预期输出（错误情况）**:
```
+----------------------+----------------+
| conf_key             | conf_value     |
+----------------------+----------------+
| internal.sip_ip     | $NULL           |  ❌ 错误
| internal.sip_port   | $NULL           |  ❌ 错误
| internal.ext-rtp-ip  | $NULL           |  ❌ 错误
+----------------------+----------------+
```

**预期输出（正确情况）**:
```
+----------------------+------------------+
| conf_key             | conf_value       |
+----------------------+------------------+
| internal.sip_ip     | 192.168.1.100    |  ✅ 正确
| internal.sip_port   | 5060             |  ✅ 正确
| internal.ext-rtp-ip  | 1.2.3.4          |  ✅ 正确
+----------------------+------------------+
```

---

### 步骤 2: 删除并重新导入 t_conf 表数据

⚠️ **删除前先备份数据库**:
```bash
mysqldump -u freeswitch -p freeswitch t_conf > t_conf_backup.sql
```

**删除错误数据**:
```sql
-- 删除 t_conf 表中 internal 相关的所有数据
DELETE FROM t_conf WHERE conf_key LIKE '%internal%';
```

**重新导入正确的配置** (方法 1 - 推荐，自动导入):
```bash
# 重启 FreeSWITCH 会自动从配置文件导入默认配置
systemctl restart freeswitch
```

**或者手动导入** (方法 2):
```sql
-- 插入正确的 internal 配置（修改为实际 IP）
INSERT INTO t_conf (conf_key, conf_value) VALUES
('internal.sip_ip', '192.168.1.100'),
('internal.sip_port', '5060'),
('internal.ext-rtp-ip', '1.2.3.4'),
('internal.ext-sip-ip', '1.2.3.4');
```

---

### 步骤 3: 重启 FreeSWITCH 服务

```bash
# 停止 FreeSWITCH
systemctl stop freeswitch

# 启动 FreeSWITCH
systemctl start freeswitch

# 查看服务状态
systemctl status freeswitch

# 实时查看启动日志
tail -f /usr/local/freeswitch/log/freeswitch.log
```

**预期输出（正常启动）**:
```
FreeSWITCH Started
Max Sessions [1000]
Session Rate [100]
SQL [Enabled]
```

**不应该再出现**:
```
Error Creating SIP UA for profile: internal (sip:mod_sofia@$NULL:5060;transport=udp,tcp)
```

---

### 步骤 4: 验证修复

```bash
# 1. 检查 sofia 状态
fs_cli -x "sofia status profile internal"

# 预期输出:
# Profile internal 192.168.1.100 [RUNNING]

# 2. 检查数据库配置
fs_cli -x "eval \$\${local_ip_v4}"

# 预期输出: 实际的 IP 地址，而不是 $NULL

# 3. 查看注册的分机
fs_cli -x "show registrations"

# 4. 测试分机注册
# 使用 SIP 软电话注册，应该能成功
```

---

## 🚨 其他可能原因

### 原因 1: 端口被占用

**现象**:
```
The likely causes for this are:
1) Another application is already listening on the specified address.
```

**排查**:
```bash
# 检查 5060 端口占用
netstat -tuln | grep 5060

# 或使用 lsof
lsof -i :5060
```

**解决方案**:
```bash
# 如果是其他进程占用，停止该进程
sudo kill -9 <PID>

# 或者修改 FreeSWITCH 的 SIP 端口
# 编辑 /usr/local/freeswitch/conf/sip_profiles/internal.xml
# 修改 <param name="sip-port" value="5060"/> 为其他端口
```

---

### 原因 2: 配置文件语法错误

**排查**:
```bash
# 检查 internal profile 配置
xmllint --noout /usr/local/freeswitch/conf/sip_profiles/internal.xml

# 查看启动日志中的其他错误
tail -100 /usr/local/freeswitch/log/freeswitch.log | grep ERROR
```

---

### 原因 3: 数据库连接失败

**现象**:
```
SQL [Disabled]
```

**排查**:
```bash
# 检查数据库连接
mysql -u freeswitch -p -e "SELECT 1"

# 检查 ODBC 配置
cat /usr/local/freeswitch/conf/autoload_configs/odbc.conf.xml
```

---

## 📝 预防措施

### 1. 定期备份数据库

```bash
# 备份整个 freeswitch 数据库
mysqldump -u freeswitch -p freeswitch > freeswitch_backup_$(date +%Y%m%d).sql

# 只备份 t_conf 表
mysqldump -u freeswitch -p freeswitch t_conf > t_conf_backup_$(date +%Y%m%d).sql

# 设置自动备份（cron）
# 每天凌晨 2 点备份
0 2 * * * mysqldump -u freeswitch -p freeswitch t_conf > /backup/t_conf_$(date +\%Y\%m\%d).sql
```

---

### 2. 修改配置前检查

在修改数据库配置前：

```bash
# 1. 备份表
mysqldump -u freeswitch -p freeswitch t_conf > /tmp/t_conf_backup.sql

# 2. 查看当前配置
mysql -u freeswitch -p freeswitch -e "SELECT * FROM t_conf WHERE conf_key LIKE '%internal%'"

# 3. 记录修改内容
echo "修改时间: $(date)" >> /tmp/t_conf_changes.log
echo "修改内容: ..." >> /tmp/t_conf_changes.log
```

---

### 3. 使用配置文件而非直接修改数据库

**推荐做法**:
- 修改 `vars.xml` 而不是直接改数据库
- 使用 `fs_cli` 命令而不是直接 SQL
- 使用 XML 配置文件而不是数据库导入

**示例**:
```xml
<!-- 在 vars.xml 中配置 -->
<X-PRE-PROCESS cmd="set" data="local_ip_v4=192.168.1.100"/>
<X-PRE-PROCESS cmd="set" data="external_ip_v4=1.2.3.4"/>
```

---

## 🔧 快速修复脚本

### 自动修复脚本

```bash
#!/bin/bash
# fix_null_domain.sh - 修复 FreeSWITCH $NULL 域名问题

echo "===== FreeSWITCH Domain Fix Script ====="

# 1. 备份数据库
echo "[1/4] Backing up database..."
mysqldump -u freeswitch -p freeswitch t_conf > /tmp/t_conf_backup_$(date +%Y%m%d_%H%M%S).sql
if [ $? -eq 0 ]; then
    echo "✓ Backup completed"
else
    echo "✗ Backup failed"
    exit 1
fi

# 2. 删除错误的 internal 配置
echo "[2/4] Removing invalid internal configs..."
mysql -u freeswitch -p freeswitch <<EOF
DELETE FROM t_conf WHERE conf_key LIKE '%internal%';
EOF

if [ $? -eq 0 ]; then
    echo "✓ Invalid configs removed"
else
    echo "✗ Database query failed"
    exit 1
fi

# 3. 重启 FreeSWITCH
echo "[3/4] Restarting FreeSWITCH..."
systemctl restart freeswitch

# 等待服务启动
sleep 5

# 4. 验证修复
echo "[4/4] Verifying fix..."
STATUS=$(systemctl is-active freeswitch)
if [ "$STATUS" = "active" ]; then
    echo "✓ FreeSWITCH is running"

    # 检查是否还有 $NULL 错误
    if tail -20 /usr/local/freeswitch/log/freeswitch.log | grep -q '\$NULL'; then
        echo "✗ Error still exists: $NULL found in logs"
        exit 1
    else
        echo "✓ No $NULL errors found"
    fi
else
    echo "✗ FreeSWITCH failed to start"
    exit 1
fi

echo ""
echo "===== Fix completed successfully ====="
```

**使用方法**:
```bash
# 保存脚本
vim fix_null_domain.sh

# 添加执行权限
chmod +x fix_null_domain.sh

# 运行脚本
sudo ./fix_null_domain.sh
```

---

## 📚 相关文档

- [FreeSWITCH Sofia 配置](https://freeswitch.org/confluence/display/FREESWITCH/Sofia+Configuration)
- [FreeSWITCH 数据库配置](https://freeswitch.org/confluence/display/FREESWITCH/Configuration)
- [呼入接入公司环境配置](voip/fs/FreeSWITCH呼入接入公司环境配置/)
- [外呼失败 NORMAL_TEMPORARY_FAILURE](voip/fs/故障排查/外呼失败-NORMAL-TEMPORARY-FAILURE/)

---

## 💡 最佳实践

1. **不要直接修改数据库**: 使用配置文件和 fs_cli 命令
2. **定期备份**: 每次修改配置前备份数据库
3. **检查配置语法**: 修改配置后使用 `xmllint` 检查语法
4. **逐步验证**: 修改后逐步验证每个功能
5. **查看日志**: 遇到问题先查看日志，定位根本原因

---

**文档版本**: v2.0
**最后更新**: 2026-01-28
**维护者**: FreeSWITCH 运维团队
