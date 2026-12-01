---
title: JSBC SIP 错误响应分析
date: '2026-08-28 10:52:23'
permalink: voip/opensips/故障排查/JSBC-SIP错误响应分析/
categories:
  - VoIP
  - OpenSIPS
tags:
  - SIP
  - OpenSIPS
  - JSBC
  - 故障排查
  - sip
  - jsbc
  - opensips
  - troubleshooting
updated: '2026-08-28 10:52:23'
collection: {profile: wiki, id: voip}
---

# JSBC SIP 错误响应分析

> 整理 JSBC 项目中所有 SIP 4xx/5xx 错误响应，说明触发条件、出现原因及解决方案。
> 涵盖 SBC 主动发送和被动透传的所有错误场景。

---

## 一、错误响应总览

| 错误码 | 说明 | 触发模块 | 出现次数 |
|--------|------|----------|----------|
| 404 | Not Found | seq_request.m4 | 1 |
| 481 | RAck Does Not Exist | seq_request.m4 | 1 |
| 483 | Too Many Hops | prep.m4 | 1 |
| 485 | Route Ambiguous | inner_to_outer.m4 | 2 |
| 487 | Dialogs Limit Exceeded | init_request.m4 | 1 |
| 487 | Trunk Limit Exceeded | trunk_concurrence.m4 | 1 |
| 480 | Temporarily Unavailable | missed_call.m4 | 1 |
| 500 | Internal Server Error | init_request.m4, relay.m4, play_media.m4 | 4 |
| 503 | Service Unavailable | outer_to_inner.m4, register.m4 | 3 |
| 504 | Outbound Forbidden | inner_to_outer.m4 | 1 |

---

## 二、4xx 客户端错误详解

### 2.1 404 Not Found

**触发位置:** `m4/seq_request.m4:70`

**触发代码:**
```
sl_send_reply(404,"Not here");
```

**触发条件:**
- 请求在序列化处理中（如 ACK、BYE、PRACK 等 in-dialog 请求）
- `topology_hiding_match()` 匹配失败（SBC 拓扑隐藏无法还原对话信息）
- 且请求不是 ACK 或 BYE（ACK/BYE 会尝试 `t_check_trans()` 做事务匹配）

**出现原因:**
1. **对话状态丢失:** SBC 重启后内存中的 dialog 信息丢失，后续的 in-dialog 请求无法匹配到原有对话
2. **Dialog DB 模式配置不当:** `CF_DIALOG_DB_MODE=0`（不写数据库），重启即丢失所有对话
3. **集群同步未生效:** 主备切换时 dialog 未正确同步到备用节点
4. **请求超时到达:** 对话已被清理后，迟到的 re-INVITE 或 INFO 请求无法匹配
5. **Call-ID 或 Tag 被篡改:** 中间设备修改了 SIP 头部导致匹配失败

**日志特征:**
```
LOG_PREFIX topology_hiding_not_matched
```

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 开启对话持久化 | 设置 `CF_DIALOG_DB_MODE=1`（实时）或 `2`（延迟） | SBC 可能重启的场景 |
| 开启集群同步 | 确保 `CF_DIALOG_REPLICATION_CLUSTER=1` 且集群通信正常 | 主备模式 |
| 调整对话超时 | 适当增大 `CF_DIALOG_MAX_TIMEOUT` | 长时间通话场景 |
| 检查中间设备 | 确保中继/防火墙不修改 SIP 头部 | 网络排查 |
| 客户端处理 | 客户端收到 404 后应重新发起 INVITE 建立新对话 | 无法修改 SBC 时 |

---

### 2.2 481 RAck Does Not Exist

**触发位置:** `m4/seq_request.m4:50`

**触发代码:**
```
t_reply(481, "RAck Does Not Exist");
```

**触发条件:**
- 请求是 PRACK（可靠临时响应确认）
- 处于放音流程中（`$avp(play)` 有值）
- PRACK 中的 RAck 头部值与 SBC 记录的 RSeq 值不匹配

**出现原因:**
1. **PRACK 序列号错误:** 客户端发送的 PRACK 中 RAck 值与 SBC 在 183 响应中设置的 RSeq 不一致
2. **183 响应丢失:** 客户端未收到 SBC 发送的 183（含 RSeq），导致后续 PRACK 使用错误的序列号
3. **网络丢包/乱序:** 中间网络导致 PRACK 到达时序列号与当前对话状态不同步
4. **多次 183 导致 RSeq 更新:** SBC 发送多个 183 响应，RSeq 递增，但客户端只看到了较早的 RSeq

**相关逻辑:**
```
# onreply.m4 中记录 RSeq
if($rs == 183 && isflagset("PLAY_MEDIA")) {
    if($hdr(RSeq)){
        $dlg_val(rseq) = $hdr(RSeq);
    }
}

# seq_request.m4 中校验 RAck
$avp(RAck) = $(hdr(RAck){s.select,0, }{s.int});
if($avp(RAck) == $dlg_val(rseq)){
    t_reply(200, "OK");
} else {
    t_reply(481, "RAck Does Not Exist");
}
```

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 检查网络质量 | 确保信令链路不丢包，特别是 183 响应的可靠传输 | 频繁出现时 |
| 检查客户端实现 | 确保客户端正确从 183 的 RSeq 头部取值填入 PRACK 的 RAck | 新客户端接入 |
| 禁用 100rel | 若客户端不支持可靠临时响应，不发送带 RSeq 的 183 | 兼容性处理 |
| 检查 RSeq 一致性 | 确认 play_media 路由中生成的 RSeq 与对话存储的 rseq 一致 | 调试排查 |

---

### 2.3 483 Too Many Hops

**触发位置:** `m4/prep.m4:11-13`

**触发代码:**
```
if (!mf_process_maxfwd_header(10)) {
    sl_send_reply(483,"Too Many Hops");
    exit;
}
```

**触发条件:**
- SIP 请求的 `Max-Forwards` 头部值递减到 0 或小于 0
- SBC 将阈值设为 10，即最多允许经过 10 个 SIP 跳转

**出现原因:**
1. **SIP 环路:** 请求在 SBC 与其他设备之间循环转发，每次经过一个跳点 Max-Forwards 减 1
2. **配置错误导致路由环路:** `dispatcher` 或 `dr_gateways` 配置将请求指回 SBC 自身
3. **多层代理:** 请求在到达 SBC 前已经过多跳代理（如多个 B2BUA、代理服务器），Max-Forwards 已接近耗尽
4. **Edge 路由配置错误:** dispatcher 中 Edge 地址配置为 SBC 自身的地址
5. **Loose Route 失败:** `loose_route()` 将请求路由回自身

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 检查 dispatcher 配置 | 确认 dispatcher 表中没有将 SBC 自身 IP 作为 destination | 路由环路 |
| 检查 dr_gateways | 确认网关地址不包含 SBC 自身地址 | 路由环路 |
| 排查路由环路 | 通过 HEP 抓包 (`CF_HOMER`) 查看 SIP 消息经过的完整路径 | 定位环路节点 |
| 调大阈值 | 评估是否需要将阈值从 10 调大（需修改 m4/prep.m4） | 多跳场景 |
| 检查 Record-Route | 确保 SBC 正确设置 Record-Route，后续请求不循环 | in-dialog 请求环路 |

---

### 2.4 485 Route Ambiguous

**触发位置:** `m4/inner_to_outer.m4:55` 和 `m4/inner_to_outer.m4:77`

**触发代码:**
```
# 场景1: 透传路由 - 网关查找失败
sl_send_reply(485, "route ambiguous!");

# 场景2: 动态路由 - 路由规则匹配失败
sl_send_reply(485, "route ambiguous!");
```

**触发条件 (场景1 - 透传路由):**
- 请求来自内部（Edge），走透传模式（`pass=yes`）
- 目标地址（RURI 中的 IP）在 `dr_gateways` 表中未找到匹配的网关

**触发条件 (场景2 - 动态路由):**
- 请求来自内部（Edge），走动态路由模式
- `do_routing()` 函数执行失败，根据主叫的 groupId 和被叫前缀无法匹配到路由规则

**出现原因:**

**场景1:**
1. `dr_gateways` 表中未配置目标中继的地址
2. RURI 中的域名/IP 与 `dr_gateways.address` 字段不匹配
3. 网关状态为禁用（`state != 0`）

**场景2:**
1. `dr_rules` 表中没有匹配被叫号码前缀的规则
2. `dr_groups` 表中未给主叫分配正确的 groupId
3. 路由规则指向的网关列表为空
4. `dr_carriers` 中运营商被禁用
5. `find_groupId_from_fU` 逻辑返回了错误的 groupId

**日志特征:**
```
LOG_PREFIX cr_route failed! send reply 485.          # 场景1
LOG_PREFIX cr_route failed! <groupId> send reply 485. # 场景2
```

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 检查 dr_gateways 表 | 确认目标中继地址已正确录入，且 `type=2` | 场景1 |
| 检查 dr_rules 表 | 确认有匹配被叫号码前缀的规则，`gwlist` 不为空 | 场景2 |
| 检查 dr_groups 表 | 确认主叫用户已分配正确的 groupId | 场景2 |
| 检查 dr_carriers 表 | 确认运营商 `state=0`（启用） | 场景2 |
| 通过 UI 检查 | 在 SBC-UI 管理界面查看路由配置是否完整 | 通用排查 |
| 查看日志中 groupId | 根据日志输出的 groupId 反查 dr_groups 和 dr_rules | 定位问题 |

> **相关案例:** [485 cr_route_failed 运营商ID重复](voip/opensips/故障排查/485-cr-route-failed-运营商ID重复/)

---

### 2.5 487 Dialogs Limit Exceeded

**触发位置:** `m4/init_request.m4:23-26`

**触发代码:**
```
$var(dialog_limit) = "CF_MAX_DIALOG_LIMIT";
if( $var(dialog_limit) && $DLG_count >= $(var(dialog_limit){s.int}) ) {
    sl_send_reply(487, "dialogs limit exceeded");
    exit;
}
```

**触发条件:**
- 当前 SBC 上的活跃对话数量达到或超过 `CF_MAX_DIALOG_LIMIT` 设定的上限
- 注意：`CF_MAX_DIALOG_LIMIT` 的值是 base64 编码的

**出现原因:**
1. **并发量超限:** 系统并发通话数达到许可上限
2. **对话泄漏:** 已结束的通话因 bug 未正确释放 dialog 资源
3. **Dialog 超时设置过大:** `CF_DIALOG_MAX_TIMEOUT=21600`（6小时），僵尸对话长时间不释放
4. **攻击流量:** 大量恶意 INVITE 消耗 dialog 资源
5. **内存不足:** OpenSIPS 的共享内存不足以创建更多对话

**日志特征:**
```
LOG_PREFIX There are <count> dialogs, max value is CF_MAX_DIALOG_LIMIT
```

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 提升并发上限 | 修改 `CF_MAX_DIALOG_LIMIT` 值（注意 base64 编码格式） | 容量不足 |
| 排查对话泄漏 | 通过 `opensips-cli` 检查是否有异常长时间活跃的 dialog | 对话泄漏 |
| 缩短超时时间 | 适当减小 `CF_DIALOG_MAX_TIMEOUT` | 僵尸对话 |
| 增加内存 | 增大 OpenSIPS 启动参数 `-m`（默认 1024MB） | 内存不足 |
| 开启限速 | 配置 `pike` 模块限制每 IP 的 INVITE 频率 | 攻击防护 |
| 监控告警 | 通过 Prometheus 监控 `active_dialogs` 指标，接近上限时告警 | 主动预防 |

---

### 2.6 487 Trunk Limit Exceeded

**触发位置:** `m4/trunk_concurrence.m4:36-39`

**触发代码:**
```
if($avp(current_trunk_concurrence) > $avp(max_trunk_concurrence)){
    sl_send_reply(487, "Trunk limit exceeded");
    exit;
}
```

**触发条件:**
- 通过某条中继（trunk）的并发通话数超过了 `dr_gateways` 表中该网关 `attrs` 字段里 `mc` 参数设定的上限
- 例如：`attrs=mc=100` 表示该中继最大并发 100 路

**出现原因:**
1. **中继容量不足:** 配置的 `mc` 值小于实际业务并发需求
2. **业务高峰:** 话务高峰时段超出中继承载能力
3. **中继配错:** `mc` 参数配置了错误的数值
4. **单中继承载过大:** 所有话务路由到单一中继，未做负载均衡
5. **统计不释放:** BYE/CANCEL 未正确触发并发统计递减（`update_stat` 的 -1 操作未执行）

**日志特征:**
```
LOG_PREFIX Current trunk concurrence is <current>, have exceeded max trunk concurrence limit <max>!
```

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 增大 mc 值 | 在 `dr_gateways` 的 attrs 中增加 `mc` 参数值（需中继实际支持） | 容量不足 |
| 增加中继线路 | 配置多条中继，通过 `dr_carriers` 做负载均衡 | 容量不足 |
| 调整路由权重 | 通过 `dr_rules` 的 `sort_alg` 和 gateway 权重分散话务 | 负载不均 |
| 监控中继使用率 | 通过 Grafana Dashboard 监控 `wj_trunk_concurrence` 统计值 | 主动预防 |
| 检查 BYE 处理 | 确认 BYE/CANCEL 正确执行 `update_stat(..., -1)` | 统计不释放 |

---

### 2.7 480 Temporarily Unavailable (由 408 转换)

**触发位置:** `m4/missed_call.m4:24-27`

**触发代码:**
```
if(isflagset("PLAY_MEDIA") && t_local_replied("last") && $T_reply_code == 408){
    t_reply(480, "Temporarily Unavailable");
}
```

**触发条件:**
- 通话处于呼入放音流程中（`PLAY_MEDIA` 标志已设置）
- SBC 本地回复了 408 Request Timeout（放音结束后超时）
- SBC 主动将 408 转换为 480 返回给上游

**出现原因:**
1. **放音完成后无人接听:** 呼入放音结束后，被叫未在超时时间内应答
2. **放音时长计算问题:** `sox.sh` 计算的音频时长不准确，导致超时时间设置过短
3. **被叫不可达:** 放音期间被叫端出现故障，无法接通
4. **RTPengine 异常:** 放音媒体流异常终止，导致超时

**日志特征:**
```
LOG_PREFIX play media. change response to 480
```

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 检查放音文件 | 确认放音文件存在且 sox.sh 能正确计算时长 | 放音异常 |
| 调整超时时间 | 检查 `$T_fr_inv_timeout` 的计算逻辑（放音时长 + 2 秒） | 超时过短 |
| 检查被叫状态 | 确认被叫分机已注册且可达 | 被叫不可达 |
| 检查 RTPengine | 确认 RTPengine 正常运行且端口范围足够 | 媒体异常 |
| 优化放音流程 | 评估是否需要在放音后给被叫更多振铃时间 | 业务优化 |

> **相关案例:** [外呼 480 Temporarily Unavailable](voip/opensips/故障排查/外呼480-Temporarily-Unavailable/)

---

## 三、5xx 服务端错误详解

### 3.1 500 Internal Server Error

**触发位置:** 共 4 处

| 位置 | 文件 | 行号 | 触发条件 |
|------|------|------|----------|
| 1 | init_request.m4 | 5 | `create_dialog("B")` 失败 |
| 2 | relay.m4 | 68 | `t_relay(,$var(destination))` 失败 |
| 3 | relay.m4 | 72 | `t_relay()` 失败 |
| 4 | play_media.m4 | 40 | `t_relay()` 在放音流程中失败 |

#### 场景1: create_dialog 失败

**触发代码:**
```
if(!create_dialog("B")){
    xlog("L_ERR","LOG_PREFIX Failed to create dialog!\n");
    send_reply(500,"Internal Server Error");
    exit();
}
```

**出现原因:**
1. **共享内存不足:** OpenSIPS 的共享内存（`-m` 参数，默认 1024MB）不足以创建新的 dialog 结构
2. **Dialog 数量达上限:** 系统级 dialog 限制被触发
3. **内部数据结构损坏:** 长时间运行后内存碎片化或数据结构异常
4. **数据库连接失败:** `create_dialog("B")` 的 `B` 标志表示同步到集群，若集群通信失败可能导致创建失败

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 增加共享内存 | 增大启动参数 `-m` 的值（如 `-m 2048`） | 内存不足 |
| 检查对话数 | `opensips-cli -x mi dlg_list` 查看当前对话数 | 对话过多 |
| 检查集群状态 | 确认 clusterer 模块通信正常 | 集群模式 |
| 定期重启 | 设置定期维护窗口重启 SBC 释放内存碎片 | 长期运行 |

#### 场景2/3: t_relay 失败

**触发代码:**
```
# 场景2: 有指定目的地
if (!t_relay(,$var(destination))) {
    send_reply(500,"Internal Error");
}

# 场景3: 无指定目的地
if (!t_relay()) {
    send_reply(500,"Internal Error");
}
```

**出现原因:**
1. **目标不可达:** RURI 或 `$du` 指定的目标地址无法连接（网络不通、端口未监听）
2. **DNS 解析失败:** 目标域名的 DNS 解析失败
3. **发送套接字错误:** `$socket_out` 设置了不存在的套接字
4. **传输层错误:** TCP/TLS 连接建立失败
5. **事务层异常:** OpenSIPS TM 模块内部错误

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 检查网络连通性 | `ping`/`nc -zv` 测试到目标地址的网络 | 目标不可达 |
| 检查 DNS 解析 | `nslookup` 或 `dig` 测试域名解析 | DNS 问题 |
| 检查 socket 配置 | 确认 `set_send_socket` 设置的 IP 和端口存在 | 套接字错误 |
| 检查 TLS 证书 | 确认 TLS 连接的证书配置正确 | TLS 连接失败 |
| 查看详细日志 | 临时将 `CF_LOG_LEVEL` 设为 4（DEBUG） | 定位具体原因 |

#### 场景4: play_media t_relay 失败

**触发代码:**
```
if (!t_relay()) {
    send_reply(500,"Internal Error");
}
```

**出现原因:**
1. **SBC 自身服务异常:** 放音流程中将 INVITE 转发给自己（`$ru = "sip:CF_INNER_IP:CF_INNER_UDP_PORT"`），如果对应端口未正常监听则失败
2. **路由环路保护:** 转发给自己的请求被 Max-Forwards 拦截
3. **OpenSIPS 内部错误:** TM 模块在处理自环请求时出错

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 检查 UDP 端口 | 确认 `CF_INNER_UDP_PORT` 正常监听 | 端口未监听 |
| 检查 Max-Forwards | 确认转发给自己的请求 Max-Forwards 值足够（至少 > 1） | 跳数限制 |
| 检查放音配置 | 确认 `CF_INNER_IP` 配置正确 | 配置错误 |

---

### 3.2 503 Service Unavailable

**触发位置:** 共 3 处

| 位置 | 文件 | 行号 | 触发条件 |
|------|------|------|----------|
| 1 | register.m4 | 3 | `add_path_received("SBC")` 失败 |
| 2 | register.m4 | 18 | `ds_select_domain()` 在注册路由中失败 |
| 3 | outer_to_inner.m4 | 24 | `ds_select_domain()` 在呼入路由中失败 |

#### 场景1: 注册 Path 错误

**触发代码:**
```
if (!add_path_received("SBC")){
    sl_send_reply(503, "Internal Path Error");
}
```

**出现原因:**
1. **RR 模块未加载:** `add_path_received` 依赖 `rr` 模块，若模块加载失败则函数不可用
2. **Path 头部构建失败:** 内部错误导致无法正确构建 Path 头部
3. **内存不足:** 构建头部时内存分配失败

> **注意:** 此处 `add_path_received` 失败后没有 `exit`，请求仍会继续执行后续逻辑，这是一个潜在 bug。

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 检查 rr 模块 | 确认 `module.m4` 中加载了 `rr` 模块 | 模块未加载 |
| 检查模块日志 | 查看启动日志中是否有模块加载错误 | 模块加载失败 |
| 添加 exit | 在 `sl_send_reply` 后添加 `exit` 防止继续执行 | 修复 bug |

#### 场景2/3: Dispatcher 选择失败

**触发代码:**
```
if (!ds_select_domain($avp(setid), CF_SELECT_EDGE_ALG)) {
    send_reply(503,"Service Unavailable");
    exit;
}
```

**出现原因:**
1. **Edge 全部离线:** dispatcher 表中对应 `setid` 的所有 Edge 节点都处于不可用状态（state != 0）
2. **setid 无效:** 请求中的 `$avp(setid)` 值在 dispatcher 表中不存在
3. **Dispatcher 表为空:** 未配置任何 Edge 节点
4. **网关 attrs 缺少 setid:** 中继网关的 `attrs` 字段未配置 `setid` 参数
5. **探测失败:** Edge 探测超时导致节点被标记为不可用（`CF_DS_PING_INTERVAL=30`）

**日志特征:**
```
LOG_PREFIX reply 503 Service Unavailable
```

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 检查 dispatcher 表 | 确认 Edge 节点已配置且 `state=0` | 配置缺失 |
| 检查 Edge 状态 | 通过 `opensips-cli -x mi ds_list` 查看节点状态 | 节点离线 |
| 检查 setid 配置 | 确认 `dr_gateways.attrs` 中包含正确的 `setid` 参数 | setid 无效 |
| 检查探测配置 | 评估 `CF_DS_PING_INTERVAL` 和探测超时是否合理 | 误判离线 |
| 增加冗余 Edge | 配置多个 Edge 节点做高可用 | 单点故障 |
| 手动激活节点 | `opensips-cli -x mi ds_set_state 0 <setid> <index>` | 紧急恢复 |

> **相关案例:** [Dispatcher 灰度流量路由异常](voip/opensips/故障排查/dispatcher-gray-traffic-routing/)

---

### 3.3 504 Outbound Forbidden

**触发位置:** `m4/inner_to_outer.m4:10-11`

**触发代码:**
```
send_reply(504,"Outbound Forbbiden");
```

> **注意:** 原因短语拼写有误，应为 "Forbidden" 而非 "Forbbiden"。

**触发条件:**
- 请求来自内部（Edge/分机）
- 不在禁呼白名单中（`IS_IN_WHITE_LIST` 标志未设置）
- 且 `allow_outbound` 不等于 "1"（当前时间处于禁呼时段）

**出现原因:**
1. **禁呼时段生效:** `timer_outbound` 路由判断当前时间处于配置的禁呼时段
2. **白名单未配置:** 号码未被加入白名单，禁呼时段内无法外呼
3. **定时规则配置错误:** `timer_outbound` 的时间规则配置有误，导致本不应禁呼的时间被禁呼
4. **时区问题:** 服务器时区与业务时区不一致

**日志特征:**
```
LOG_PREFIX reply 504 Outbound Forbbiden.
```

**解决方案:**

| 方案 | 具体操作 | 适用场景 |
|------|----------|----------|
| 检查禁呼规则 | 查看当前生效的禁呼时间段配置 | 规则排查 |
| 添加白名单 | 将需要 24 小时外呼的号码加入白名单 | 特殊号码 |
| 调整禁呼时段 | 修改禁呼时间段，确保符合业务需求 | 时段配置 |
| 检查服务器时间 | `date` 确认服务器时区和时间正确 | 时区问题 |
| 修正拼写 | 将 "Forbbiden" 修正为 "Forbidden" | 代码修正 |

---

## 四、failure_route 中的被动错误处理

`failure_route[missed_call]` 不主动发送错误响应，但记录了从下游收到的所有 3xx/4xx/5xx/6xx 错误。以下是下游可能返回的错误及其处理：

### 4.1 downstream 408 Request Timeout

**出现原因:**
- 被叫侧未在 `fr_timeout`（默认 2 秒）或 `fr_inv_timeout` 内响应
- 被叫设备离线或网络不可达

**SBC 处理:** 在放音场景下转换为 480（见 2.7 节），其他场景直接透传

> **相关案例:** [408 Request Timeout 网关信令不通](voip/opensips/故障排查/408-Request-Timeout-网关信令不通/)

### 4.2 downstream 401/407 认证挑战

**出现原因:**
- UAC 注册模式下，中继/注册服务器要求认证
- SBC 作为 UAC 向上游注册时需要鉴权

**SBC 处理:**
```
if(isflagset("IS_UAC_REG") && $T_reply_code =~ "407|401"){
    if (uac_auth()) {
        t_relay();  # 自动携带认证信息重发
    }
}
```

### 4.3 downstream 487 Request Terminated (CANCEL)

**出现原因:**
- 主叫在被叫应答前发送了 CANCEL

**SBC 处理:** 记录 `end_type=1`（正常取消），`result_code=1`，写入话单

### 4.4 其他 3xx/4xx/5xx/6xx

**SBC 处理:** 记录 `end_type=0`（异常结束），`result_code=-1`，写入话单并透传错误响应

---

## 五、错误处理流程图

```
INVITE 到达 SBC
    │
    ├── prep.m4: sipmsg_validate 失败 → 静默丢弃 (exit)
    ├── prep.m4: Max-Forwards 耗尽  → 483 Too Many Hops
    │
    ├── check_source_ip.m4: 判断来源方向
    │
    ├── init_request.m4: create_dialog 失败 → 500 Internal Error
    ├── init_request.m4: Dialog 数量超限   → 487 Dialogs Limit
    │
    ├── 内→外方向:
    │   ├── timer_outbound: 禁呼时段      → 504 Outbound Forbidden
    │   ├── inner_to_outer: 网关未找到     → 485 Route Ambiguous
    │   ├── inner_to_outer: 路由规则无匹配 → 485 Route Ambiguous
    │   └── trunk_concurrence: 中继超限    → 487 Trunk Limit
    │
    ├── 外→内方向:
    │   └── outer_to_inner: Edge 不可用    → 503 Service Unavailable
    │
    ├── register:
    │   ├── add_path_received 失败         → 503 Internal Path Error
    │   └── ds_select_domain 失败          → 503 Service Unavailable
    │
    ├── relay.m4: t_relay 失败             → 500 Internal Error
    │
    └── failure_route (下游响应):
        ├── 408 + 放音模式                  → 480 Temporarily Unavailable
        ├── 401/407 + UAC 注册              → 自动认证重发
        ├── 487 + CANCEL                    → 记录正常取消
        └── 其他 3xx/4xx/5xx/6xx            → 透传 + 记录话单

序列请求 (in-dialog):
    ├── topology_hiding_match 失败          → 404 Not Found
    └── PRACK RAck 不匹配                   → 481 RAck Does Not Exist
```

---

## 六、排查通用方法

### 6.1 日志级别调整

临时开启 DEBUG 级别查看详细 SIP 消息流：
```
# 修改 jsbc.env
CF_LOG_LEVEL=4
# 重启 SBC
```

### 6.2 HEP 抓包

配置 Homer/siphub 跟踪所有 SIP 消息：
```
CF_HOMER=<siphub_ip>:<port>
```

> **相关工具:** [sngrep 可视化抓包工具](voip/工具类/sngrep-可视化抓包工具/)

### 6.3 关键 OpenSIPS 命令

```bash
# 查看当前对话数
opensips-cli -x mi dlg_list | wc -l

# 查看 dispatcher 状态
opensips-cli -x mi ds_list

# 查看中继网关状态
opensips-cli -x mi dr_gw_status

# 查看集群节点状态
opensips-cli -x mi clusterer_list

# reload 网关
opensips-cli -x mi dr_reload

# 查看 dialog profile (中继并发)
opensips-cli -x mi profile_get_size trunkConcurrence/b <trunk_ip>
```

### 6.4 Prometheus 监控指标

| 指标 | 说明 |
|------|------|
| `opensips_active_dialogs` | 当前活跃对话数 |
| `wj_trunk_concurrence:*` | 各中继当前并发数 |
| `opensips_dialogs_rejected` | 被拒绝的对话数（含 487） |
| `opensips_rcv_5xx` | 收到的 5xx 响应数 |

---

## 相关文档

- [OpenSIPS 数据库表功能说明](voip/opensips/架构参考/数据库表功能说明/)
- [配置文件语法错误排查](voip/opensips/故障排查/配置文件语法错误-set-advertised-port参数为空/)
- [402 No Trunk Group](voip/opensips/402-no-trunk-group/)
- [408 Request Timeout](voip/opensips/故障排查/408-Request-Timeout-网关信令不通/)
- [422 Session Timer Too Small](voip/opensips/故障排查/422-Session-Timer-Too-Small/)
- [484 Address Incomplete](voip/opensips/故障排查/484-Address-Incomplete/)
- [499 Edge Send Timeout](voip/opensips/故障排查/499-Edge-Send-Timeout/)
