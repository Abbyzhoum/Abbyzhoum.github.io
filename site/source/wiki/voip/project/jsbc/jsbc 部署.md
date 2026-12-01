---
title: jsbc 部署
date: '2026-07-15 17:17:36'
permalink: voip/project/jsbc/jsbc-部署/
categories:
  - VoIP
  - JSBC
tags:
  - JSBC
  - 环境搭建
updated: '2026-07-15 17:17:36'
collection: {profile: wiki, id: voip}
---

## 系统前置准备

如果是Debian机器，需要先安装Docker：
```bash
apt install docker.io
```

## 部署步骤前置步骤

### 下载压缩包
```bash
wget http://192.168.60.11:30000/ss/j-sbc/-/archive/24.11.0/j-sbc-24.11.0.tar.gz
```

### 解压压缩包
```bash
tar -zxvf j-sbc-24.2.0.tar.gz
```

### 进入解压后的目录
```bash
cd j-sbc-24.2.0/
```

### 复制env文件到家目录下
```bash
make copy-env-to-home
```

### <span style="color: red; font-weight: bold;">修改env中环境变量</span>
```bash
vim ~/.jsbc-ui.env
```

> **注意**：**jsbc需要的数据库sql文件在项目中的`sql`目录下。**

### 启动 jsbc-ui

```bash
make ui
```

启动后访问：`http://<服务器IP>:3000`

### <span style="color: red; font-weight: bold;">在 UI 界面新增 SBC 集群配置（关键步骤）</span>

> **这是部署中最容易出错的一步，漏做或配错会导致 SBC 无法启动！**

登录 UI 后，进入 **集群管理** 页面，新增一条 SBC 配置。需要重点关注以下两个字段：

| 字段 | 说明 | 对应 env 变量 |
|------|------|--------------|
| **集群 ID** | 标识 SBC 所属集群，同一集群的主/备节点必须一致 | `CF_CLUSTER_ID` |
| **节点 ID** | 标识集群内不同节点，每个节点必须唯一 | `CF_NODE_ID` |

> **核心原则**：UI 中填写的 **集群 ID** 和 **节点 ID** 必须与 `~/.jsbc.env` 中的 `CF_CLUSTER_ID` 和 `CF_NODE_ID` 完全一致，否则 SBC 服务启动时会因找不到匹配的集群/节点而失败。

### 修改环境变量

```bash
vim ~/.jsbc.env
```

确保 `CF_CLUSTER_ID` 和 `CF_NODE_ID` 与 UI 中配置的值一致。

> **一键化配置**（可选）：`make init`

### 完整配置流程

```
make ui → UI 集群管理新增 SBC（记下集群ID和节点ID）→ 修改 ~/.jsbc.env 中的 CF_CLUSTER_ID 和 CF_NODE_ID → make rtpengine-prd → make sbc-prd
```

### 启动rtpengine
```bash
make rtpengine-prd
```

### 启动jsbc
```bash
make sbc-prd
```

> **注意**：不同的场景，只有env中环境变量设置不同，部署步骤是一样的。
> 每步具体执行操作参考部署过程文档4. jsbc部署过程（容器版）

## 负载均衡模式环境变量配置

以下环境变量配置仅展示IP相关部分。

### 1. 单网卡无NAT

**环境信息**
- 网卡IP：192.168.40.186

**IP相关环境变量**

```bash
# -------------------------------------
# rtpengine需要设置的变量为

# rtpengine对接内部平台的ip，主备模式设置为虚IP
private_ip=192.168.40.186
# 双网卡情况下，第二张网卡的ip
# 如果是单网卡，填写内网ip即可
public_ip=192.168.40.186

# rtpengine对内部平台的nat ip,如果没有nat,填写private_ip
priv_nat_ip=192.168.40.186
# rtpengine对外部线路的nat ip,如果没有nat,填写public_ip
pub_nat_ip=192.168.40.186

#----------------------------------------
# sbc需要设置的变量为：

# 对接内部平台的ip
CF_INNER_IP=192.168.40.186

# 对内部平台的NAT地址，没有NAT就写成CF_INNER_IP
CF_INNER_NAT_IP=192.168.40.186

# 对外部网关的NAT地址，没有NAT就写成CF_INNER_IP
CF_OUTER_NAT_IP=192.168.40.186

# 集群中SBC属于的集群ID；主副sbc的集群ID要一致
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_CLUSTER_ID=1

# 集群中SBC属于的节点ID；副sbc需改为对应值
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_NODE_ID=186
```

### 2. 单网卡单侧NAT

**环境信息**
- 网卡IP：192.168.40.186
- 对外NAT IP：192.168.10.11

**IP相关环境变量**

```bash
# -------------------------------------
# rtpengine需要设置的变量为

# rtpengine对内部平台的ip，主备模式设置为虚IP
private_ip=192.168.40.186
# 双网卡情况下，第二张网卡的ip
# 如果是单网卡，填写内网ip即可
public_ip=192.168.40.186

# rtpengine对接内部平台的nat ip,如果没有nat,填写private_ip
priv_nat_ip=192.168.40.186
# rtpengine对接外部线路的nat ip,如果没有nat,填写public_ip
pub_nat_ip=192.168.10.11

#----------------------------------------
# sbc需要设置的变量为：

# 对接内部平台的ip
CF_INNER_IP=192.168.40.186

# 对内部平台的NAT地址，没有NAT就写成CF_INNER_IP
CF_INNER_NAT_IP=192.168.40.186

# 对外部网关的NAT地址，没有NAT就写成CF_INNER_IP
CF_OUTER_NAT_IP=192.168.10.11

# 集群中SBC属于的集群ID；主副sbc的集群ID要一致
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_CLUSTER_ID=1

# 集群中SBC属于的节点ID；副sbc需改为对应值
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_NODE_ID=186
```

### 3. 单网卡双向NAT

**环境信息**
- 网卡IP：192.168.40.186
- 对内NAT：192.168.200.11
- 对外NAT：192.168.10.11

**相关环境变量**

```bash
# -------------------------------------
# rtpengine需要设置的变量为

# rtpengine对内部平台的ip，主备模式设置为虚IP
private_ip=192.168.40.186
# 双网卡情况下，第二张网卡的ip
# 如果是单网卡，填写内网ip即可
public_ip=192.168.40.186

# rtpengine对内部平台的nat ip,如果没有nat,填写private_ip
priv_nat_ip=192.168.200.11
# rtpengine对外部线路的nat ip,如果没有nat,填写public_ip
pub_nat_ip=192.168.10.11

#----------------------------------------
# sbc需要设置的变量为：

# 对接内部平台的ip
CF_INNER_IP=192.168.40.186

# 对内部平台的NAT地址，没有NAT就写成CF_INNER_IP
CF_INNER_NAT_IP=192.168.200.11

# 对外部网关的NAT地址，没有NAT就写成CF_INNER_IP
CF_OUTER_NAT_IP=192.168.10.11

# 集群中SBC属于的集群ID；主副sbc的集群ID要一致
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_CLUSTER_ID=1

# 集群中SBC属于的节点ID；副sbc需改为对应值
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_NODE_ID=186
```

### 4. 双网卡无NAT

**环境信息**
- 网卡1：192.168.40.186
- 网卡2：192.168.60.158

**环境变量**

```bash
# -------------------------------------
# rtpengine需要设置的变量为

# rtpengine对内部平台的ip，主备模式设置为虚IP
private_ip=192.168.40.186
# 双网卡情况下，第二张网卡的ip
# 如果是单网卡，填写内网ip即可
public_ip=192.168.60.158

# rtpengine对内部平台的nat ip,如果没有nat,填写private_ip
priv_nat_ip=192.168.40.186
# rtpengine对外部线路的nat ip,如果没有nat,填写public_ip
pub_nat_ip=192.168.60.158

#----------------------------------------
# sbc需要设置的变量为：

# 对接内部平台的ip
CF_INNER_IP=192.168.40.186

# 对内部平台的NAT地址，没有NAT就写成CF_INNER_IP
CF_INNER_NAT_IP=192.168.40.186

# 对外部网关的NAT地址，没有NAT就写成CF_INNER_IP
CF_OUTER_NAT_IP=192.168.60.158

# 双网卡情况下，下面这个环境变量写第二张网卡的IP，一般也是外网IP，单网卡注释掉
CF_INNER2_IP=192.168.60.158

# 集群中SBC属于的集群ID；主副sbc的集群ID要一致
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_CLUSTER_ID=1

# 集群中SBC属于的节点ID；副sbc需改为对应值
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_NODE_ID=186
```

### 5. 双网卡单侧NAT

**环境信息**
- 网卡1：192.168.40.186
- 网卡2：192.168.60.158
- 对外NAT：192.168.10.11

**环境变量**

```bash
# -------------------------------------
# rtpengine需要设置的变量为

# rtpengine对内部平台的ip，主备模式设置为虚IP
private_ip=192.168.40.186
# 双网卡情况下，第二张网卡的ip
# 如果是单网卡，填写内网ip即可
public_ip=192.168.60.158

# rtpengine对内部平台的nat ip,如果没有nat,填写private_ip
priv_nat_ip=192.168.40.186
# rtpengine对外部线路的nat ip,如果没有nat,填写public_ip
pub_nat_ip=192.168.10.11

#----------------------------------------
# sbc需要设置的变量为：

# 对接内部平台的ip
CF_INNER_IP=192.168.40.186

# 对内部平台的NAT地址，没有NAT就写成CF_INNER_IP
CF_INNER_NAT_IP=192.168.40.186

# 对外部网关的NAT地址，没有NAT就写成CF_INNER_IP
CF_OUTER_NAT_IP=192.168.10.11

# 双网卡情况下，下面这个环境变量写第二张网卡的IP，一般也是外网IP，单网卡注释掉
CF_INNER2_IP=192.168.60.158

# 集群中SBC属于的集群ID；主副sbc的集群ID要一致
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_CLUSTER_ID=1

# 集群中SBC属于的节点ID；副sbc需改为对应值
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_NODE_ID=186
```

### 6. 双网卡双向NAT

**环境信息**
- 网卡1：192.168.40.186
- 网卡2：192.168.60.158
- 对内NAT：192.168.200.11
- 对外NAT：192.168.10.11

**环境变量**

```bash
# -------------------------------------
# rtpengine需要设置的变量为

# rtpengine对内部平台的ip，主备模式设置为虚IP
private_ip=192.168.40.186
# 双网卡情况下，第二张网卡的ip
# 如果是单网卡，填写内网ip即可
public_ip=192.168.60.158

# rtpengine对内部平台的nat ip,如果没有nat,填写private_ip
priv_nat_ip=192.168.200.11
# rtpengine对外部线路的nat ip,如果没有nat,填写public_ip
pub_nat_ip=192.168.10.11

#----------------------------------------
# sbc需要设置的变量为：

# 对接内部平台的ip
CF_INNER_IP=192.168.40.186

# 对内部平台的NAT地址，没有NAT就写成CF_INNER_IP
CF_INNER_NAT_IP=192.168.200.11

# 对外部网关的NAT地址，没有NAT就写成CF_INNER_IP
CF_OUTER_NAT_IP=192.168.10.11

# 双网卡情况下，下面这个环境变量写第二张网卡的IP，一般也是外网IP，单网卡注释掉
CF_INNER2_IP=192.168.60.158

# 集群中SBC属于的集群ID；主副sbc的集群ID要一致
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_CLUSTER_ID=1

# 集群中SBC属于的节点ID；副sbc需改为对应值
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_NODE_ID=186
```

## 主备模式（以单网卡单侧NAT为例）

**环境信息**
- 主：网卡 192.168.60.12，对外NAT 192.168.10.12
- 备：网卡 192.168.60.13，对外NAT 192.168.10.13
- VIP：192.168.60.11

### 1. 修改内核配置

由于只能监听本机网卡ip，而keepalived只有使用的那台机器网卡才会有虚ip，所以需要将只能监听网卡ip改掉。

```bash
# 向sysctl.conf写入配置
echo "net.ipv4.ip_nonlocal_bind=1" >> /etc/sysctl.conf

# reload 配置
sysctl -p

# 查看是否生效
sysctl -n net.ipv4.ip_nonlocal_bind
```

### 2. 启动keepalived

**主节点配置：**
```
vrrp_instance VI_1 {
    state MASTER  # 这里不要改
    interface ens192
    virtual_router_id 10 # 这里不要改
    priority 101
    advert_int 1
    authentication {
        auth_type PASS
        auth_pass 1111
    }
    virtual_ipaddress {
        192.168.60.11
    }
}
```

**备节点配置：**
```
vrrp_instance VI_1 {
    state BACKUP # 这里不要改
    interface ens192
    virtual_router_id 10 # 这里不要改
    priority 100
    advert_int 1
    authentication {
        auth_type PASS
        auth_pass 1111
    }
    virtual_ipaddress {
        192.168.60.11
    }
}
```

**参数说明：**
- `vrrp_instance`：vrrp实例
- `state`：初始的状态，分为MASTER和BACKUP，MASTER会被首先使用，如果主机器挂了，会自动使用BACKUP；主机器恢复后，虚ip会直接从BACKUP转移到MASTER上
- `interface`：网卡
- `virtual_router_id`：指定VRRP实例ID，范围是0-255。（主和备需要一样，不要写默认的51，可能会冲突）
- `priority`：权重，数字越大权重越大（只有当state一样时，才会根据权重选择）
- `advert_int`：指定发送VRRP通告的间隔。单位是秒
- `authentication`：认证，使用默认的即可
  - `auth_type PASS|AH`：指定认证方式。PASS简单密码认证(推荐), AH:IPSEC认证(不推荐)
  - `auth_pass 1234`：指定认证所使用的密码。最多8位
- `virtual_ipaddress`：指定虚ip地址
  - `<IPADDR>/<MASK> brd <IPADDR> dev <STRING> scope <SCOPE> label <LABEL>`

> **注意**：只有`virtual_ipaddress`和`priority`需要改，`state`和`virtual_router_id`不要改

```bash
systemctl restart keepalived # 重载配置文件
systemctl enable keepalived # 设置keepalived开机启动
```

### 3. 修改环境变量文件

（只举例IP相关环境变量，其余功能相关的按照需求配置）

```bash
vim ~/.jsbc.env
```

**主节点配置：**

```bash
# -------------------------------------
# rtpengine需要设置的变量为

# rtpengine对内部平台的ip，主备模式设置为虚IP
private_ip=192.168.60.11
# 双网卡情况下，第二张网卡的ip
# 如果是单网卡，填写内网ip即可
public_ip=192.168.60.11

# rtpengine对内部平台的nat ip,如果没有nat,填写private_ip
priv_nat_ip=192.168.60.11
# rtpengine对外部线路的nat ip,如果没有nat,填写public_ip
pub_nat_ip=192.168.10.12

#----------------------------------------
# sbc需要设置的变量为：

# 对接内部平台的ip
CF_INNER_IP=192.168.60.12

# 对内部平台的NAT地址，没有NAT就写成CF_INNER_IP
CF_INNER_NAT_IP=192.168.60.11

# 对外部网关的NAT地址，没有NAT就写成CF_INNER_IP
CF_OUTER_NAT_IP=192.168.10.12

# 虚IP，没有的话注释掉
CF_VIRTUAL_IP=192.168.60.11

# 集群中SBC属于的集群ID；主副sbc的集群ID要一致
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_CLUSTER_ID=1

# 集群中SBC属于的节点ID；副sbc需改为对应值
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_NODE_ID=12

# 决定此SBC在主备SBC中是否为主SBC;副sbc需改为0
# 非主备模式下此值无所谓
CF_MASTER=1

# 会话同步到数据库的模式
# 0 不用数据库
# 1 实时写数据库
# 2 延迟写数据库
CF_DIALOG_DB_MODE=0

# 会话是否在集群中同步. 仅在主备模式有必要同步，负载均衡模式下，没必要同步
# 0 不同步
# 1 同步
CF_DIALOG_REPLICATION_CLUSTER=1
```

**备节点配置：**

```bash
# -------------------------------------
# rtpengine需要设置的变量为

# rtpengine对内部平台的ip，主备模式设置为虚IP
private_ip=192.168.60.11
# 双网卡情况下，第二张网卡的ip
# 如果是单网卡，填写内网ip即可
public_ip=192.168.60.11

# rtpengine对内部平台的nat ip,如果没有nat,填写private_ip
priv_nat_ip=192.168.60.11
# rtpengine对外部线路的nat ip,如果没有nat,填写public_ip
pub_nat_ip=192.168.10.13

#----------------------------------------
# sbc需要设置的变量为：

# 对接内部平台的ip
CF_INNER_IP=192.168.60.13

# 对内部平台的NAT地址，没有NAT就写成CF_INNER_IP
CF_INNER_NAT_IP=192.168.60.11

# 对外部网关的NAT地址，没有NAT就写成CF_INNER_IP
CF_OUTER_NAT_IP=192.168.10.13

# 虚IP，没有的话注释掉
CF_VIRTUAL_IP=192.168.60.11

# 集群中SBC属于的集群ID；主副sbc的集群ID要一致
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_CLUSTER_ID=1

# 集群中SBC属于的节点ID；副sbc需改为对应值
# 即使不使用主备模式，此参数要与UI集群管理中的一致，否则无法启动
CF_NODE_ID=13

# 决定此SBC在主备SBC中是否为主SBC;副sbc需改为0
# 非主备模式下此值无所谓
CF_MASTER=0

# 会话同步到数据库的模式
# 0 不用数据库
# 1 实时写数据库
# 2 延迟写数据库
CF_DIALOG_DB_MODE=0

# 会话是否在集群中同步. 仅在主备模式有必要同步，负载均衡模式下，没必要同步
# 0 不同步
# 1 同步
CF_DIALOG_REPLICATION_CLUSTER=1
```

### 4. 启动jsbc-ui，添加数据

```bash
# 启动jsbc-ui
make ui
```

网页输入 `http://192.168.60.12:3000/#/` 登录UI界面

用户名和密码：`admin`

在集群管理中添加SBC的数据。

### 5. 启动jsbc和rtpengine

```bash
# 启动rtpengine
make rtpengine-prd

# 启动jsbc
make sbc-prd
```

使用 `docker ps` 查看是否成功启动。
