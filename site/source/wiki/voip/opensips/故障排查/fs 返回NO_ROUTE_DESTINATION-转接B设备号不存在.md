---
title: fs 返回NO_ROUTE_DESTINATION-转接B设备号不存在
date: '2026-09-02 15:35:14'
permalink: voip/opensips/故障排查/fs-返回NO-ROUTE-DESTINATION-转接B设备号不存在/
categories:
  - VoIP
  - OpenSIPS
tags:
  - SIP
  - OpenSIPS
  - 故障排查
updated: '2026-09-02 15:35:14'
collection: {profile: wiki, id: voip}
---

# FS 返回 NO_ROUTE_DESTINATION —— 转接 B 设备号不存在

> **排查方向：==NO_ROUTE_DESTINATION 由 FS 返回 → 查 FS 日志定位报错 → 在 freeswitch.log.10 找 B leg 设备号 → FS 找不到再去 Core（OpenSIPS）日志==**
>
> ![no_route_destination](/voip/images/no_route_destination.jpg)
>
> Leg A 信令时序图（排查入口）：通话 16:52:44 建立，仅 7 秒后 FS 侧 `192.168.2.57:8628` 于 16:52:51 发出 BYE，携带 `Reason: Q.850;cause=3;text="NO_ROUTE_DESTINATION"`（红框）
>
> **涉及日志**
>
> | 项目 | 值 |
> | --- | --- |
> | 故障时间 | 2026-08-28 16:52:51 |
> | Call-ID | `b1754520-1d60-1240-eab0-fa163ec8947f` |
> | 坐席 channel | `13900000001@sip.example.internal`（uuid `d5bd3617-54e6-468e-9825-2a0505f01e84`） |
> | 信令图主被叫 | 865711 → `13900000001`（sip.example.internal） |
> | 转接目标（B 设备号） | `50002@sip.example.internal` |
> | Core 节点 | k8s-node-vmqy76-k68kdeyhjy |
>
> **① FS 报错重点** —— 按坐席 uuid grep 定位，★ 为关键报错行：
>
> ```log
> 16:52:51.714623 [DEBUG] switch_ivr_originate.c:4035 Originate Resulted in Error Cause: 3 [NO_ROUTE_DESTINATION]   ★ B 腿 originate 失败
> 16:52:51.714623 [INFO] mod_dptools.c:3653 Originate Failed.  Cause: NO_ROUTE_DESTINATION   ★ 报错主行
> 16:52:51.714623 [NOTICE] switch_channel.c:5050 Hangup sofia/internal/13900000001@sip.example.internal [CS_EXECUTE] [NO_ROUTE_DESTINATION]   ★ 通道挂起
> 16:52:51.714623 [DEBUG] mod_sofia.c:462 sofia/internal/13900000001@sip.example.internal Overriding SIP cause 404 with 485 from the other leg   ★ 关键线索：B leg 404（转接目标查无此号），被对端腿 485 覆盖
> 16:52:51.714623 [DEBUG] mod_sofia.c:522 Sending BYE to sofia/internal/13900000001@sip.example.internal   ← 信令图上那条 BYE 的来源
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:168 sofia/internal/13900000001@sip.example.internal Standard REPORTING, cause: NO_ROUTE_DESTINATION   ★ 最终上报的挂机原因
> ```
>
> **② FS 完整过程日志**（channel `13900000001@sip.example.internal`，含收尾状态机流转）：
>
> ```log
> 16:52:51.694616 [DEBUG] switch_ivr_async.c:1596 Stop recording file …/6666@sip.example.internal/2416351640113645623_d5bd3617-….wav   ← 转接失败开始收尾：停录音
> 16:52:51.694616 [DEBUG] switch_core_media_bug.c:1329 Removing BUG(session_record) from sofia/internal/13900000001@sip.example.internal
> 16:52:51.714623 [DEBUG] switch_ivr_originate.c:4035 Originate Resulted in Error Cause: 3 [NO_ROUTE_DESTINATION]   ★ 主日志①：B 腿 originate 失败
> 16:52:51.714623 [DEBUG] switch_channel.c:2178 (sofia/internal/13900000001@sip.example.internal) Callstate Change RING_WAIT -> ACTIVE
> 16:52:51.714623 [INFO] mod_dptools.c:3653 Originate Failed.  Cause: NO_ROUTE_DESTINATION   ★ 主日志②：转接发起失败的原因码
> 16:52:51.714623 [NOTICE] switch_channel.c:5050 Hangup sofia/internal/13900000001@sip.example.internal [CS_EXECUTE] [NO_ROUTE_DESTINATION]
> 16:52:51.714623 [DEBUG] switch_core_session.c:2983 sofia/internal/13900000001@sip.example.internal skip receive message [PHONE_EVENT] (channel is hungup already)
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:647 (sofia/internal/13900000001@sip.example.internal) State EXECUTE going to sleep
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:581 (sofia/internal/13900000001@sip.example.internal) Running State Change CS_HANGUP (Cur 35 Tot 4476)
> 16:52:51.714623 [DEBUG] mod_unimrcp.c:929 (ASR-29814) Waiting for MRCP session to terminate   ← 收尾：销毁 ASR MRCP 会话
> 16:52:51.714623 [DEBUG] mod_unimrcp.c:1838 (ASR-29814) Destroying MRCP session
> 16:52:51.714623 [DEBUG] mod_unimrcp.c:1583 (ASR-29814) READY ==> CLOSED
> 16:52:51.714623 [DEBUG] mod_unimrcp.c:856 (ASR-29814) audio queue destroyed
> 16:52:51.714623 [DEBUG] switch_core_media_bug.c:1329 Removing BUG(detect_speech) from sofia/internal/13900000001@sip.example.internal
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:844 (sofia/internal/13900000001@sip.example.internal) Callstate Change ACTIVE -> HANGUP
> 16:52:51.714623 [DEBUG] mod_sofia.c:462 sofia/internal/13900000001@sip.example.internal Overriding SIP cause 404 with 485 from the other leg   ★ 关键线索：B leg 404（转接目标查无此号），被对端腿的 485 覆盖
> 16:52:51.714623 [DEBUG] mod_sofia.c:468 Channel sofia/internal/13900000001@sip.example.internal hanging up, cause: NO_ROUTE_DESTINATION
> 16:52:51.714623 [DEBUG] mod_sofia.c:522 Sending BYE to sofia/internal/13900000001@sip.example.internal   ← 原通话腿被 BYE，坐席侧感知转接失败
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:59 sofia/internal/13900000001@sip.example.internal Standard HANGUP, cause: NO_ROUTE_DESTINATION
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:846 (sofia/internal/13900000001@sip.example.internal) State HANGUP going to sleep
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:616 (sofia/internal/13900000001@sip.example.internal) State Change CS_HANGUP -> CS_REPORTING
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:581 (sofia/internal/13900000001@sip.example.internal) Running State Change CS_REPORTING (Cur 35 Tot 4476)
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:932 (sofia/internal/13900000001@sip.example.internal) State REPORTING
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:168 sofia/internal/13900000001@sip.example.internal Standard REPORTING, cause: NO_ROUTE_DESTINATION   ★ 主日志③：最终上报的挂机原因
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:932 (sofia/internal/13900000001@sip.example.internal) State REPORTING going to sleep
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:607 (sofia/internal/13900000001@sip.example.internal) State Change CS_REPORTING -> CS_DESTROY
> 16:52:51.714623 [DEBUG] switch_core_session.c:1753 Session 4473 (sofia/internal/13900000001@sip.example.internal) Locked, Waiting on external entities
> 16:52:51.714623 [NOTICE] switch_core_session.c:1771 Session 4473 (sofia/internal/13900000001@sip.example.internal) Ended
> 16:52:51.714623 [NOTICE] switch_core_session.c:1775 Close Channel sofia/internal/13900000001@sip.example.internal [CS_DESTROY]
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:735 (sofia/internal/13900000001@sip.example.internal) Running State Change CS_DESTROY (Cur 34 Tot 4476)
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:745 (sofia/internal/13900000001@sip.example.internal) State DESTROY
> 16:52:51.714623 [DEBUG] mod_sofia.c:379 sofia/internal/13900000001@sip.example.internal SOFIA DESTROY
> 16:52:51.714623 [DEBUG] switch_core_state_machine.c:175 sofia/internal/13900000001@sip.example.internal Standard DESTROY
> ```
>
> **③ B leg 对端设备号定位** —— `vim /usr/local/freeswitch/log/freeswitch.log.10`，按 16:52:51 时间点翻查 originate / B 腿 INVITE 上下文，即可拿到对端设备号 `50002@sip.example.internal`
>
> **④ Core（OpenSIPS）日志**（FS 中找不到设备号时的追查路径）—— `zgrep 50002 opensips_2026-08-28-16-57.log.gz`：
>
> ```log
> Aug 28 16:52:51.666981 opensips[512]: INVITE <null> b1754520-… 192.168.2.57:8629 119399793 sip:6666@cloud.example.internal -> sip:50002@sip.example.internal sip:50002@192.168.2.52:18627 >>> r_prep >>
> Aug 28 16:52:51.667547 opensips[512]: INVITE <null> b1754520-… 192.168.2.57:8629 119399793 sip:6666@cloud.example.internal -> sip:50002@sip.example.internal sip:50002@192.168.2.52:18627 >>> processing
> Aug 28 16:52:51.667965 opensips[512]: INVITE <null> b1754520-… 192.168.2.57:8629 119399793 sip:6666@cloud.example.internal -> sip:50002@sip.example.internal sip:50002@sip.example.internal >>> query route
> Aug 28 16:52:51.667984 opensips[512]: INVITE <null> b1754520-… >>> avp(domain_attrs)=max_contacts=1   ← 域属性正常
> Aug 28 16:52:51.667991 opensips[512]: INVITE <null> b1754520-… >>> set extRe by default
> Aug 28 16:52:51.668063 opensips[512]: INVITE <null> b1754520-… >>> Fetch r_id by domain from cache. r_id = 6, caller_id_dpid = 1, callee_id_dpid = 2, trunk_group = jsbc, wj_query:cachedb=9471962   ← 路由查询链路本身正常
> Aug 28 16:52:51.668072 opensips[512]: INVITE <null> b1754520-… >>> db_query_route_result: 6;1;2;jsbc
> Aug 28 16:52:51.668098 opensips[512]: ERROR:dialplan:rule_translate: the string 50002 matched the match_exp ^(\d+)$ but not the subst_exp ^[987](\d+)$!   ← 50002 以 5 开头，不在 9/8/7 号码翻译白名单内
> Aug 28 16:52:51.668128 opensips[512]: INVITE <null> b1754520-… >>> begin route... carrier=carrier1 trunk_group=jsbc
> Aug 28 16:52:51.668165 opensips[512]: INFO:carrierroute:cr_do_route: rewrite_uri_recursor doesn't complete, uri 50002, carrier 1, domain 0   ★ 路由树里找不到匹配 50002 的前缀
> Aug 28 16:52:51.668169 opensips[512]: INVITE <null> b1754520-… >>> cr_route failed! send reply 485 cr_route failed.   ★ Core 直接回 485，INVITE 未被转发 —— 即 FS 侧那条 485 的来源
> ```
>
> **关键观察**
> 1. 通话建立仅 7 秒即 BYE：转接刚发起就失败，非通话中故障
> 2. FS 日志报错重点：`Originate Failed. Cause: NO_ROUTE_DESTINATION`（cause 3）；`Overriding SIP cause 404 with 485 from the other leg` 表明 **B leg 404（转接目标查无此号）**、被对端腿 485 覆盖
> 3. 在 `freeswitch.log.10` 中找到 B leg 对端设备号：`50002@sip.example.internal`（FS 中找不到再去 core 日志追查）
> 4. Core 侧两级路由都匹配不上 50002（dialplan 不翻译 + carrierroute 无前缀），回 `485 cr_route failed`，INVITE 未被转发 —— 即 FS 侧那条 485 的来源
> 5. 结论：**转接 B 设备号 50002 不存在**（非合法中继前缀且路由树无条目）→ 转接失败、原通话被 BYE

---

## 0. 原因分析

| 项目 | 值 |
|---|---|
| 故障现象 | 转接发起腿 `Originate Failed. Cause: NO_ROUTE_DESTINATION`（cause 3），B leg 404 被对端腿 485 覆盖，原通话被 BYE |
| 爆点位置 | FS：`mod_sofia.c:462 Overriding SIP cause 404 with 485 from the other leg`；Core：`cr_do_route rewrite_uri_recursor doesn't complete` → `send reply 485 cr_route failed` |
| 根因 | 转接 B 设备号 `50002` 在 `sip.example.internal` 域不存在：不是 dialplan 允许翻译的中继号段（subst_exp 只放行 9/8/7 开头），carrierroute 路由树（carrier1）里也没有覆盖它的前缀条目 |
| 触发场景 | 坐席向未配置/不存在的设备号发起转接 |
| 与 [485-cr_route_failed-运营商ID重复](voip/opensips/故障排查/485-cr-route-failed-运营商ID重复/) 的区别 | 该案例是路由数据配错（运营商 ID 重复，匹配到未配置的 carrier 9）；本案例是号码本身不存在 |

### 0.1 FS 侧三条主日志怎么读

- `Originate Resulted in Error Cause: 3 [NO_ROUTE_DESTINATION]` / `Originate Failed. Cause: NO_ROUTE_DESTINATION`：转接发起的 B 腿没建起来，cause 3 对应「无路由目的地」
- `Overriding SIP cause 404 with 485 from the other leg`：B leg 先返回 **404（用户不存在）**，对端腿（Core）的 **485** 传回后覆盖为最终 SIP cause（485 在 FS 映射为 `NO_ROUTE_DESTINATION`）——看到这行即可判定「转接目标号码在核心侧查无」，下一步就是在 FS 日志里找转接目标腿、确认设备号
- `Standard REPORTING, cause: NO_ROUTE_DESTINATION`：最终上报的挂机原因，坐席侧感知转接失败

### 0.2 Core 侧两条报错的分工

- `dialplan:rule_translate` 的 ERROR 只表示「50002 不做号码翻译」——它匹配了通用匹配式 `^(\d+)$` 但不满足转换式 `^[987](\d+)$`，即 5 开头不属于中继号段，dialplan 原样放行
- 真正致命的是 `carrierroute: rewrite_uri_recursor doesn't complete`——路由前缀树里最长匹配也找不到 50002 的任何前缀，无法改写 R-URI。即使 dialplan 不报错，走到这一步同样 485

## 1. 修复方案

**排查路径（按实际动线：信令图 → FS 报错 → freeswitch.log.10 找 B leg 设备号 → Core 兜底）**：

1. **先看信令时序图**：BYE 携带 `Reason: Q.850;cause=3;text="NO_ROUTE_DESTINATION"`，由 FS 侧节点返回 → 排查从 FS 日志入手
2. **查 Edge（FS）日志定位报错**，按转接发起 channel 的 uuid grep：
   ```bash
   grep d5bd3617-54e6-468e /usr/local/freeswitch/log/freeswitch.log*
   ```
   命中报错重点：`Originate Failed. Cause: NO_ROUTE_DESTINATION`、`Standard REPORTING, cause: NO_ROUTE_DESTINATION`；cause 覆盖行 `Overriding SIP cause 404 with 485 from the other leg` → B leg 404，判定转接目标在核心侧查无
3. **查 B leg 对端设备号**：`vim /usr/local/freeswitch/log/freeswitch.log.10`，按报错时间点翻查 originate 拨号串 / B 腿 INVITE 上下文，找到对端设备号（本例 `sip:50002@sip.example.internal`）
4. **FS 中找不到设备号时，再去 Core（OpenSIPS）日志追查**（拿到设备号可直接带关键字）：
   ```bash
   zgrep 50002 opensips_2026-08-28-16-57.log.gz
   ```
   看到 `485 cr_route failed` 即确认 Core 拒绝了这次转接 INVITE
5. **确认 B 设备号是否存在**（三选一命中即可判定）：
   ```bash
   # 注册表里有没有这个分机的在线注册
   opensips-cli -x mi ul_show_contacts location 50002@sip.example.internal
   # carrierroute 路由树里有没有 50002（或 5 开头）的前缀条目
   opensips-cli -x mi cr_show_routes
   ```
   同时在业务/运营管理平台核对 B 设备号配置
6. 按结果处理：
   - **号码确实不存在** → 业务侧改用正确的 B 设备号，或先补配设备/路由数据
   - **号码应该存在** → 对照 [485-cr_route_failed-运营商ID重复](voip/opensips/故障排查/485-cr-route-failed-运营商ID重复/) 排查运营商 ID 重复导致匹配到未配置 carrier 的情况；若属于新号段，需在 carrierroute 增加对应前缀并核对 dialplan 的 subst_exp 是否放行

**预防**：转接动作发起前，业务侧先校验 B 设备号存在性，避免无效转接直接打断原通话。

## 2. 验证修复

用一个确认存在的 B 设备号重新发起转接，重复排查步骤 3、4 的 grep：

| 阶段 | FS（Edge）日志表现 | Core（OpenSIPS）日志表现 |
| --- | --- | --- |
| 修复前 | `Originate Resulted in Error Cause: 3 [NO_ROUTE_DESTINATION]` → `Sending BYE` | `rewrite_uri_recursor doesn't complete` + `send reply 485 cr_route failed`，INVITE 无后续转发 |
| 修复后 | originate 后出现对方振铃/应答（`CHANNEL_PROGRESS` / `CHANNEL_ANSWER`），通话保持 | `query route` → `begin route...` 后无 485，R-URI 被 rewrite 并转发至 jsbc 中继组 |

## 3. RFC 与参考文档

### 3.1 SIP 信令规范
- **RFC 3261**：404 Not Found、485 响应语义，BYE 会话拆除
- **RFC 3515**：REFER 方法（转接的信令基础）
- **RFC 5589**：SIP 呼叫转接（call transfer）框架，咨询转接/盲转的推荐流程

### 3.2 号码与路由
- **RFC 3263**：SIP 请求目标解析（通过 DNS/路由机制确定下一跳），对应 Core 路由选路失败的场景

### 3.3 实现层参考
- OpenSIPS **dialplan 模块**：`match_exp` / `subst_exp` 的匹配与替换语义
- OpenSIPS **carrierroute 模块**：`rewrite_uri_recursor` 的前缀树最长匹配规则、carrier/domain 寻址
- FreeSWITCH **hangup cause 表**：SIP 响应码与 `SWITCH_CAUSE` 映射（404/485 → cause 3 `NO_ROUTE_DESTINATION`），及 `mod_sofia` 的 cause 覆盖（Overriding）逻辑
- 相关实践：[JSBC-SIP错误响应分析](voip/opensips/故障排查/JSBC-SIP错误响应分析/)

## 4. 附录

### 4.1 关键日志锚点

| 时间 | 位置 | 日志 | 说明 |
| --- | --- | --- | --- |
| 16:52:51.714623 | Edge | Originate Resulted in Error Cause: 3 [NO_ROUTE_DESTINATION] | ★ 排查起点：B 腿 originate 失败 |
| 16:52:51.714623 | Edge | mod_dptools.c:3653 Originate Failed. Cause: NO_ROUTE_DESTINATION | ★ 主日志：转接失败原因码 |
| 16:52:51.714623 | Edge | Overriding SIP cause 404 with 485 from the other leg | ★ B leg 404（目标不存在），被 485 覆盖 |
| 16:52:51.714623 | Edge | switch_core_state_machine.c:168 Standard REPORTING, cause: NO_ROUTE_DESTINATION | ★ 最终上报挂机原因 |
| 16:52:51.714623 | Edge | Sending BYE to sofia/internal/13900000001@sip.example.internal | 原通话腿拆除 |
| 16:52:51.668098 | Core | ERROR:dialplan:rule_translate … not the subst_exp `^[987](\d+)$` | 50002 不在中继号段翻译白名单 |
| 16:52:51.668165 | Core | rewrite_uri_recursor doesn't complete, uri 50002, carrier 1, domain 0 | ★ 路由树无匹配前缀 |
| 16:52:51.668169 | Core | cr_route failed! send reply 485 | ★ Core 拒绝并回 485（FS 侧 485 的来源） |

### 4.2 相关文档

- [485-cr_route_failed-运营商ID重复](voip/opensips/故障排查/485-cr-route-failed-运营商ID重复/) —— 同样报 485 cr_route failed，但根因是运营商 ID 重复；两篇对照可快速区分「号码不存在」与「路由数据配错」
- [rtpcommand查询-咨询转接未推流ASR](voip/project/jsbc/故障排查/rtpcommand查询-咨询转接未推流ASR/) —— 咨询转接场景下媒体侧的排查方法
- [504 Outbound Forbidden（被禁呼）](voip/project/jsbc/504-Outbound-Forbidden（被禁呼）/)
- [jsbc 部署](voip/project/jsbc/jsbc-部署/)
