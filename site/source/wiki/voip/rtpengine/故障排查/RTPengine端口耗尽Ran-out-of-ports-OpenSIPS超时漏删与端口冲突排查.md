---
title: RTPengine端口耗尽Ran-out-of-ports-OpenSIPS超时漏删与端口冲突排查
date: '2026-12-16 14:49:00'
permalink: voip/rtpengine/故障排查/RTPengine端口耗尽Ran-out-of-ports-OpenSIPS超时漏删与端口冲突排查/
categories:
  - VoIP
  - RTPEngine
tags:
  - RTPEngine
  - OpenSIPS
  - 故障排查
updated: '2026-12-16 14:49:00'
collection: {profile: wiki, id: voip}
---

# RTPengine 端口耗尽（Ran out of ports）— OpenSIPS 超时漏删与端口冲突排查

> **排查方向**：**OpenSIPS 日志 `grep ERROR` 发现大批量报错（`failure route` / `no reply, send timeout`）→ 按 `call-id` 定位 RTPengine 日志（发现 `Ran out of ports` 仅剩 13 端口 & 失败呼叫 3600s 超时才销毁）→ `ss -unap` 锁定同机 OpenSIPS 临时端口冲突 → HTTP CLI（`list totals` / `list interfaces`）+ 奇偶端口统计排除代码/FD 泄漏 → 确认 `failure_route` 超时分支漏发 `delete`**
>
> **涉及环境与日志**（以下 IP、节点名已脱敏）
>
> | 项目 | 值 |
> | --- | --- |
> | 故障时间 | 2026-12-15 09:55（约 10:24~10:55 逐步超时释放恢复） |
> | 故障节点 | `k8s-node-edge-01`（`10.0.10.20`，OpenSIPS 与 RTPengine 同机共网络） |
> | RTPengine 版本 | `mr12.4.1-16`（含 `add_log` 端口队列调试日志），已连续运行 54 天（`4,628,045s`） |
> | 启动参数 | `-i 10.0.10.20!10.0.10.20 -n 7890 -c 10.0.10.20:7891 -m 20000 -M 40000 -t 0 --delete-delay=10 --max-sessions=8000 --listen-http=7892 -L 6 -f` |
> | 宿主机临时端口范围 | `net.ipv4.ip_local_port_range = 32768 60999` |
> | 典型故障 call | `663a7713-72cd-1240-6abc-fa163e7ad6e3`（端口耗尽报错）、`0c55ff7e-72c9-1240-efbc-fa163eea816a`（超时漏删实证） |
> | 日志来源 | RTPengine syslog + OpenSIPS 日志 + HTTP CLI（`:7892/cli`） |
>
> **① OpenSIPS 侧（先 `grep ERROR` 发现大批量异常）**
> ```log
> # 场景 A（663a7713-...）：中继回 575 进入 failure_route，正常调用了 rtpengine_delete（end rtp ports）
> Dec 15 09:55:09.433243 ... opensips[329]: ... 663a7713-... >>> rtpengine offer flag: ICE=remove original-sendrecv media-address=10.0.10.20   ← offer 失败未拦截，继续外呼
> Dec 15 09:55:11.116889 ... opensips[329]: ERROR ... 663a7713-... >>> enter failure route
> Dec 15 09:55:11.116898 ... opensips[329]:       ... 663a7713-... >>> Dialog is ending. Minus statistics: 10.0.20.77:43597[66]
> Dec 15 09:55:11.116902 ... opensips[329]: ERROR ... 663a7713-... >>> end rtp ports                     ← 正常触发了 delete
>
> # 场景 B（0c55ff7e-...）：中继无应答超时进入 failure_route，直接退出，漏掉 end rtp ports（未调 rtpengine_delete）
> Dec 15 09:24:02.354877 ... opensips[337]: ERROR ... 0c55ff7e-... >>> enter failure route
> Dec 15 09:24:02.354895 ... opensips[337]:       ... 0c55ff7e-... >>> Dialog is ending. Minus statistics: 10.0.20.78:43597[51]
> Dec 15 09:24:02.354902 ... opensips[337]: ERROR ... 0c55ff7e-... >>> no reply, send timeout            ★ 直接退出，缺少 ">>> end rtp ports"
> ```
>
> **② RTPengine 侧（根据上述 `call-id` 定位对应日志）**
> ```log
> # 对应场景 A（663a7713-...）：09:55 端口池已被打空至仅剩 13 个，且全部无法 bind 凑对
> Dec 15 09:55:09.432740 ... [663a7713-...]: [control] Received command 'offer' from 10.0.10.20:59685
> Dec 15 09:55:09.432906 ... [663a7713-...]: [core] Initial available_ports = 13                               ★ 20001 个端口池仅剩 13 个
> Dec 15 09:55:09.432915 ... [663a7713-...]: [core] Released port 40000, queue_len before=12 after=13          ← 边界单端口，无法凑对
> Dec 15 09:55:09.432946 ... [663a7713-...]: [core] Port 36388 bind failed, returned to queue (port occupied by other process)
> Dec 15 09:55:09.432965 ... [663a7713-...]: [core] Port 39814 bind failed, returned to queue (port occupied by other process)
> Dec 15 09:55:09.432982 ... [663a7713-...]: [core] Port 39800 bind failed, returned to queue (port occupied by other process)
> Dec 15 09:55:09.433014 ... [663a7713-...]: [core] Port 34219 bind failed, returned to queue (port occupied by other process)
> Dec 15 09:55:09.433049 ... [663a7713-...]: [core] Port 34937 bind failed, returned to queue (port occupied by other process)
> Dec 15 09:55:09.433070 ... [663a7713-...]: [core] Port 38117 bind failed, returned to queue (port occupied by other process)
> Dec 15 09:55:09.433121 ... [663a7713-...]: [core] Failure while trying to bind a port to the socket (attempts=14, available_ports=13)
> Dec 15 09:55:09.433137 ... [663a7713-...]: [core] Failed to get 2 consecutive ports on interface 10.0.10.20 for media relay (last error: Address already in use)
> Dec 15 09:55:09.433180 ... [663a7713-...]: [control] Protocol error in packet from 10.0.10.20:59685: Ran out of ports
> Dec 15 09:55:...           [663fcfa5-...]: [control] Protocol error in packet from 10.0.10.20:59685: Unknown call-id   ← offer 失败后仍发 answer 的连带报错
>
> # 对应场景 B（0c55ff7e-...）：09:24:00 分配 4 端口，因 OpenSIPS 漏发 delete，整整 60 分钟后才超时销毁
> Dec 15 09:24:00.631636 ... [0c55ff7e-...]: [core] Initial available_ports = 15065                            ← 当时空闲端口仍充裕
> Dec 15 09:24:00.631647 ... [0c55ff7e-...]: [core] Trying to bind ... 26280 / 26281 / 21442 / 21443
> Dec 15 10:24:00.117311 ... [0c55ff7e-...]: [core] Closing call due to timeout                                ★ 整整 3600s 后才释放
> Dec 15 10:24:00.120115 ... [0c55ff7e-...]: [core] --- Tag 'tyKK0Nm3H92UK', created 60:00 ago for branch ''
> Dec 15 10:24:00.120122 ... [0c55ff7e-...]: [core] --------- Port 10.0.10.20:21442 <> 10.0.10.11:32086, SSRC 0, in 0 p, 0 b, 0 e, 3600 ts, out 0 p, 0 b, 0 e
> ```
>
> **关键观察**
> 1. **非代码泄漏**：`even=6286 / odd=6286`（100% 严格成对）、`list totals`（`Owned sessions = 3,205`）与 `list interfaces`（`Ports used = 13,340 / 20,001`）三方数据完全一致，排除了 `free_ports_q` 队列泄漏及上游 `sipwise/rtpengine#2164`（偶数端口 FD 泄漏）
> 2. **1.7 秒失败呼叫锁死 4 端口 1 小时**：OpenSIPS `failure_route` 的 `no reply, send timeout` 分支未调用 `rtpengine_delete()`，叠加 RTPengine 未显式配置超时、走默认 `3600s`（1 小时），导致大量无应答呼叫将端口锁死整整 1 小时
> 3. **`delete_delay=10` 叠加短时外呼严重放大端口占用**：外呼平均通话时长仅 `16.96s`，`--delete-delay=10` 使每通已挂断呼叫再多霸占 4 个端口 10 秒，等效放大端口池占用约 `37%~50%`；同时 `-m 20000 -M 40000` 硬上限仅 `4,997` 路，远低于 `--max-sessions=8000`
> 4. **临时端口撞车**：剩余最后 13 个端口中 6 对全部撞上同机 `opensips` worker 连 `10.0.10.20:7890` 的 `ESTAB` UDP 源端口（落在默认 `ip_local_port_range = 32768~60999` 内）

---

## 0. 原因分析

### 0.1 根本原因（多因叠加）

1. **主因 ①：OpenSIPS `failure_route` 超时分支漏调 `rtpengine_delete()` + RTPengine 默认 1 小时超时**
   - 对比同一台 OpenSIPS 的两条 `failure_route` 路径：
     - 收到中继明确失败响应（如 `575`）时，执行了 `>>> end rtp ports`（50μs 后 RTPengine 收到 `delete`）；
     - 中继无应答触发本地超时（`>>> no reply, send timeout`）时，脚本直接退出，**未发送 `delete`**。
   - 由于 RTPengine 启动参数未配置 `--offer-timeout` / `--silent-timeout`，未建立媒体的半开会话按默认 **3600 秒（1 小时）**存活。09:24 时空闲端口还有 `15,065`，但在半小时内大批无应答呼叫将端口锁死 1 小时，最终在 09:55 将端口池彻底掏空；1 小时后（10:24~10:55）集中到期释放。

2. **主因 ②：端口池容量不足（与 `max_sessions` 倒挂）+ `--delete-delay=10` 放大占用**
   - 配置 `-m 20000 -M 40000` 共 `20,001` 个端口；按 RFC 3550 要求每路单边媒体占 2 个连续端口（偶数 RTP + 奇数 RTCP），一通双边音频通话占 **4 个端口**，减去边界 `40000` 与 6 对冲突端口后，物理硬上限仅 **4,997 路**，远低于启动参数里的 `--max-sessions=8000`。
   - 节点属短时长高并发外呼场景（`Average call duration = 16.96s`），`--delete-delay=10` 导致每通正常挂断或快速拒绝（如 1~2 秒即 `575`）的呼叫在收到 `delete` 后仍扣留 4 个端口 10 秒，将平峰端口占用推高至 65%~75%，大幅压缩了应对早高峰抖动的余量。

3. **叠加问题 ①：媒体端口池与宿主机 Linux 临时端口范围重叠**
   - 宿主机 `net.ipv4.ip_local_port_range = 32768 60999` 与 RTPengine 的 `20000~40000` 在 `32768~40000` 区间重叠。
   - OpenSIPS 与 RTPengine 同机共网（`10.0.10.20`），OpenSIPS 各 worker 进程对 `10.0.10.20:7890` 建立的 `connect()` 态长连接 UDP socket 随机落在该重叠区间内，永久占用了 6 个端口（`34219`、`34937`、`36388`、`38117`、`39800`、`39814`），导致端口池最后仅剩的 13 个端口全部无法凑对：

   | 剩余端口 / 端口对 | 数量 | 无法分配原因 | 占用方实证（`ss -unap`） |
   | --- | ---: | --- | --- |
   | `40000` | 1 | 到达 `max_port=40000` 边界，无 `40001` 配对 | 边界端口 |
   | `34218 / 34219` | 2 | `34218` bind 成功，`34219` 报 `EADDRINUSE` | `opensips` (pid=256871, fd=64) → `:7890` |
   | `34936 / 34937` | 2 | `34936` bind 成功，`34937` 报 `EADDRINUSE` | `opensips` (pid=256868, fd=58) → `:7890` |
   | `36388 / 36389` | 2 | `36388` 报 `EADDRINUSE` | `opensips` (pid=256865, fd=56) → `:7890` |
   | `38116 / 38117` | 2 | `38116` bind 成功，`38117` 报 `EADDRINUSE` | `opensips` (pid=256878, fd=76) → `:7890` |
   | `39800 / 39801` | 2 | `39800` 报 `EADDRINUSE` | `opensips` (pid=256861, fd=54) → `:7890` |
   | `39814 / 39815` | 2 | `39814` 报 `EADDRINUSE` | `opensips` (pid=256861, fd=6) → `:7890` |
   | **合计** | **13** | 全部无法形成可用连续偶数+奇数端口对 | 全部由 OpenSIPS 控制面长连接占用 |

4. **叠加问题 ②：OpenSIPS 未校验 `rtpengine_offer()` 返回值**
   - 当 RTPengine 返回 `Ran out of ports` 并销毁 call 后，OpenSIPS 未阻断呼叫，而是带着**未改写的内网原始 SDP**（`c=IN IP4 10.0.11.16`、`m=audio 30440`）继续发 `INVITE` 给外呼中继；中继回 `183/200` 带 SDP 时 OpenSIPS 继续调 `rtpengine_answer()`，造成日志刷屏 `Unknown call-id` 以及业务侧单通/无声。

### 0.2 故障链

```text
09:24 中继出现无应答超时
  → OpenSIPS failure_route 命中 "no reply, send timeout" 提前退出，漏发 rtpengine_delete()
  → RTPengine 按默认 3600s 超时将每通失败呼叫的 4 个端口锁死 1 小时
  → 09:55 僵尸会话 + 早高峰并发 + delete_delay=10 滞留端口三者叠加，耗尽 20000~40000 端口池（仅剩 13 个）
  → 剩余 13 个端口 = 1 个边界端口(40000) + 6 对与同机 OpenSIPS 临时端口(32768~60999)冲突的端口
  → 连续 bind EADDRINUSE → 全部新 offer 报 "Ran out of ports" 并销毁 call
  → OpenSIPS 未检查 offer 返回值继续外呼 → 对端应答触发大面积 "Unknown call-id"
  → 10:24~10:55 僵死会话集中满 3600s 超时销毁，端口池逐步回落
```

### 0.3 附带发现（非本次端口耗尽主因）

- `list totals` 显示 `Packets per second (kernel): 0`、`Packets per second (userspace): 15448`：虽然启动参数带了 `-t 0`，但宿主机未生效 `xt_RTPENGINE` 内核转发，全部媒体流量走用户态转发，高并发时需关注 CPU 开销。

---

## 1. 排障步骤实录（从 OpenSIPS ERROR 切入 → 关联 RTPengine → 线上状态定性）

### 1.1 第一步：先在 OpenSIPS 日志中 `grep ERROR`，定位大批量异常与典型 `call-id`

```bash
# ① 先查故障时段 OpenSIPS 的 ERROR 日志，快速识别大批量异常类型
zgrep "ERROR" /var/log/opensips/opensips_2026-12-15-09-*.log.gz | head -n 50

# ② 按错误关键字分类聚合，确认是不是集中爆发某类异常（如 failure route / no reply, send timeout / rtpengine 报错）
zgrep "ERROR" /var/log/opensips/opensips_2026-12-15-09-*.log.gz | awk -F'>>>' '{print $NF}' | sort | uniq -c | sort -rn | head -n 20

# ③ 从大批量 ERROR 中抽取典型 call-id，拉出单通呼叫完整信令流程
#    对比发现：575 分支打印了 "end rtp ports"；而 "no reply, send timeout" 分支直接退出，漏掉了 "end rtp ports"
zgrep "663a7713-72cd-1240-6abc-fa163e7ad6e3" opensips_2026-12-15-09-57.log.gz
zgrep "0c55ff7e-72c9-1240-efbc-fa163eea816a" opensips_2026-12-15-09-27.log.gz
```

### 1.2 第二步：拿 `call-id` 关联定位 RTPengine 日志

```bash
# ① 查 09:55 故障高峰的 call-id：定位到 "Initial available_ports = 13"、"Address already in use" 与 "Ran out of ports"
zgrep "663a7713-72cd-1240-6abc-fa163e7ad6e3" /var/log/rtpengine/rtpengine_2026-12-15-*

# ② 查 OpenSIPS "no reply, send timeout" 的 call-id：实证未收到 delete，整整 3600s 后才 "Closing call due to timeout"
zgrep "0c55ff7e-72c9-1240-efbc-fa163eea816a" /var/log/rtpengine/rtpengine_2026-12-15-*

# ③ 统计全局报错与超时释放分布（确认 Ran out of ports、Unknown call-id、Closing call due to timeout 的爆发时间窗）
zgrep -c "Ran out of ports" /var/log/rtpengine/rtpengine_2026-12-15-*.log.gz
zgrep -c "Closing call due to timeout" /var/log/rtpengine/rtpengine_2026-12-15-*.log.gz
```

### 1.3 第三步：核查启动参数、宿主机临时端口范围与端口冲突归属

```bash
# ① 查 RTPengine 实际启动参数（确认 port-min/max、delete-delay、max-sessions、HTTP/CLI 端口）
ps -ef | grep rtpengine

# ② 查宿主机临时端口范围（确认是否与 min_port~max_port 重叠）
sysctl net.ipv4.ip_local_port_range

# ③ 查冲突端口被谁占用（关键：必须用 -a 而非 -l！connect() 过的 UDP 是 ESTAB 状态，-l 看不到）
ss -unap | grep -E ':(34219|34937|36388|38117|39800|39814)\b'
```

### 1.4 第四步：排除代码/FD 泄漏（三方对账 + 奇偶校验）

```bash
# ① 统计 RTPengine 实际持有的 UDP socket 及奇偶分布
#    若 even >> odd，高度怀疑上游 Issue #2164（偶数端口 bind 成功但奇数端口失败时未 close FD）
#    本例输出 even=6286 odd=6286（1:1 严格成对），排除 FD 泄漏
ss -ulnp | grep rtpengine | wc -l
ss -ulnp | grep rtpengine | awk '{split($4,a,":"); p=a[length(a)]; if(p>=20000&&p<=40000){if(p%2==0) e++; else o++}} END{print "even="e, "odd="o}'

# ② 通过 HTTP CLI（无需安装 rtpengine-ctl）核对内部会话数与端口占用数
#    本例：Owned sessions=3205，Ports used=13340/20001 (66.7%)，与 ss 实际 socket 数完全一致
curl -s 'http://10.0.10.20:7892/cli/list+totals'
curl -s 'http://10.0.10.20:7892/cli/list+interfaces'
```

### 1.5 第五步：生产安全排查「超时未释放端口 / 僵尸会话」

> **生产注意**：高并发节点**严禁**执行 `list sessions all` 全量遍历会话（会持有全局会话表锁并输出大量数据，存在引发媒体/信令抖动风险）。生产排查应优先用**离线日志定位 `call-id`** + **轻量级只读汇总接口**。

```bash
# ① 从 RTPengine 日志直接捞取触发超时销毁的 call-id（零线上性能影响）
zgrep "Closing call due to timeout" /var/log/rtpengine/rtpengine_2026-12-15-*.log.gz | head -n 20

# ② 拿抽样 call-id 反查 OpenSIPS 与 RTPengine 完整日志，确认是否漏发 delete 及空占时长（如 3600 ts）
zgrep "<CALL-ID>" /var/log/opensips/opensips_*.log.gz
zgrep "<CALL-ID>" /var/log/rtpengine/rtpengine_*.log.gz

# ③ 查单路指定 call-id 的在线状态（单 key 精确查询，开销极小）
curl -s 'http://10.0.10.20:7892/cli/list+sessions+<CALL-ID>'

# ④ 核对 RTPengine 4 个超时参数的当前生效值（单条轻量只读）
curl -s 'http://10.0.10.20:7892/cli/list+timeout'
curl -s 'http://10.0.10.20:7892/cli/list+silenttimeout'
curl -s 'http://10.0.10.20:7892/cli/list+offertimeout'
curl -s 'http://10.0.10.20:7892/cli/list+finaltimeout'
```

---

## 2. 修复方案

### 2.1 【P0 治本】修复 OpenSIPS `failure_route` 漏删与 `offer` 容错

1. **补齐 `failure_route` 漏删端口**：
   - 在 `failure_route` 中，确保所有不再重试其他中继的终止分支（特别是 `no reply, send timeout` / 本地 `408` 超时、`t_was_cancelled()` 等）退出前均调用 `rtpengine_delete()`。
   - 全面审计 `opensips.cfg` 的 `CANCEL`、`BYE` 以及 Dialog 超时回调（`event_route` / `DLG_TIMEOUT`）路径，避免提前 `exit` 跳过 `rtpengine_delete()`。
2. **拦截 `rtpengine_offer()` 失败**：
   - 检查 `rtpengine_offer()` 返回值，返回失败（`< 0`）时直接回复 `503 Service Unavailable` 或切至备用 RTPengine 节点，**严禁将未改写的内网原始 SDP 透传给外呼中继**。

### 2.2 【P0 兜底】收紧 RTPengine 超时参数并降低 `delete_delay`

> 注意：直接修改容器内配置文件对**已运行的 RTPengine 进程不会生效**（仅启动时读取一次）。生产可分「在线热修改（止血）」与「K8s 环境变量持久化（固根）」两步操作：

#### 方式一：不重启进程，通过 HTTP CLI 在线热修改（零中断止血）

适合生产白天高峰期不停机应急，直接通过已开启的 `--listen-http=7892` 接口修改内存参数（不影响在线通话）：

```bash
# ① 查看当前生效值
curl -s 'http://<NODE_IP>:7892/cli/list+offertimeout'
curl -s 'http://<NODE_IP>:7892/cli/list+silenttimeout'
curl -s 'http://<NODE_IP>:7892/cli/list+timeout'
curl -s 'http://<NODE_IP>:7892/cli/list+finaltimeout'

# ② 在线热修改（不重启、不断通话）
curl -s 'http://<NODE_IP>:7892/cli/set+offertimeout+60'
curl -s 'http://<NODE_IP>:7892/cli/set+silenttimeout+300'

# ③ 复查确认是否生效
curl -s 'http://<NODE_IP>:7892/cli/list+offertimeout'
curl -s 'http://<NODE_IP>:7892/cli/list+silenttimeout'
curl -s 'http://<NODE_IP>:7892/cli/list+params+current' | grep -iE 'timeout|delete'
```

- **注意事项**：
  1. HTTP CLI 热修改**仅在内存中生效**，Pod 重启后会恢复默认值（`3600s`），必须配合下方「方式二」在 K8s 环境变量中持久化；
  2. 若具体构建版本返回 `Unknown 'set' command`（不支持该项热改），可先对已定位到的超长无包僵尸会话执行单路清理释放端口（不影响正常通话）：
     ```bash
     curl -s 'http://<NODE_IP>:7892/cli/terminate+<CALL-ID>'
     ```
     并按方式二安排平滑摘流重启。

#### 方式二：K8s 环境变量持久化配置（无需重新构建镜像）

`run.sh` 已预留 `delete_delay` 与 `$other_params`（注意为**双横杠** `--offer-timeout=60`），直接在 K8s Deployment/DaemonSet 环境变量中配置：

```yaml
env:
  # 降低挂断后端口延迟释放时间（外呼平均通话 16.96s，10s 过于浪费，立刻释放 ~35%+ 端口容量）
  - name: delete_delay
    value: "1"
  # 显式收紧超时参数，防止任何漏删/半开呼叫按默认 3600s 锁死端口 1 小时
  - name: other_params
    value: "--timeout=60 --offer-timeout=60 --silent-timeout=300 --final-timeout=7200"
```

| 参数 | 改造前（默认） | 建议值 | 说明 |
| --- | --- | --- | --- |
| `--delete-delay` | `10s` | `1s`（或 `0`） | 减少挂断/速拒呼叫对端口的滞留占用 |
| `--offer-timeout` | `3600s` | `60s` | 仅收到 `offer` 无 `answer` 的半开呼叫快速回收 |
| `--silent-timeout` | `3600s` | `300s` | 全程无 RTP 包 / 静音会话超时上限（如有长 hold 业务可放宽至 `600s`） |
| `--timeout` | `60s` | `60s` | 已有媒体流后断流 60 秒回收 |
| `--final-timeout` | `0`（默认禁用，无上限） | `7200s` | 单通最长兜底存活上限（默认不限制，只要不断流可无限存活） |

- **平滑重启建议**：重启会清空内存中的存量会话（导致当前在线通话断声），建议在低峰期滚动重启；若白天变更，先在 OpenSIPS 侧摘流该节点，执行 `curl -s 'http://<NODE_IP>:7892/cli/list+numsessions'` 确认存量会话归零后再重建 Pod。

### 2.3 【P1 消除冲突 + 扩容】彻底隔离临时端口并匹配 `max_sessions`

为支撑 `max_sessions=8000`（至少需要 `8000 × 4 = 32,000` 端口，留余量建议 `40,000` 端口）：

1. **宿主机调整临时端口范围**（写入 `/etc/sysctl.conf` 并执行 `sysctl -p` 持久化）：
   ```ini
   net.ipv4.ip_local_port_range = 52000 65000
   ```
2. **扩大 RTPengine 媒体端口范围**（彻底避开 `52000~65000`）：
   ```bash
   min_port=10000
   max_port=49999   # 共 40,000 端口 = 10,000 路硬上限；尾号为奇数，避免 40000 落单边界端口
   ```
   *(若宿主机暂不便修改 sysctl 仍保持 `32768~60999`，则至少将 RTPengine 调整为 `min_port=10000`、`max_port=32767`，并同步将 `max_sessions` 调低至 `5500` 以内)*
3. **确认文件描述符上限**：确保容器与宿主机 `ulimit -n` ≥ `65536`（`40,000` 端口对应 `40,000` 个 UDP socket FD）。

---

## 3. 验证与监控建议

1. **复现验证 OpenSIPS 修复**：模拟中继无响应触发本地 `408` / `no reply, send timeout`，抓日志确认 OpenSIPS 打印 `end rtp ports` 且 RTPengine 在毫秒级收到 `delete` 命令并释放端口。
2. **复现验证 `offer` 失败容错**：将测试环境端口池临时缩极小打满，确认 OpenSIPS 拦截失败并返回 `503`（不再透传内网 SDP、不再产生 `Unknown call-id`）。
3. **检查生效参数与无冲突**：
   - 重启 OpenSIPS 与 RTPengine 后执行 `ss -unap | grep :7890`，确认所有 OpenSIPS 控制源端口均落在 `52000~65000`，与 `10000~49999` 零重叠；
   - 执行 `curl -s http://10.0.10.20:7892/cli/list+offertimeout` 等命令确认超时参数已生效。
4. **补充 Prometheus 监控告警**（直接采集已有 `--listen-http=7892/metrics`）：
   - 监控接口端口使用率 `Ports used / Total ports` > `70%` 告警；
   - 监控 `rtpengine` `Owned sessions` 与 `OpenSIPS` `dialog:active_dialogs` 差值异常拉大告警；
   - 监控 `Total timed-out sessions` 突增速率告警，第一时间发现信令漏删。

---

## 4. RFC 与官方权威参考文档

### 4.1 协议标准（IETF RFC）

- **RFC 3261 — SIP: Session Initiation Protocol**（第 17 章 Transaction Layer，客户端 INVITE 事务 Timer B 超时触发本地 `408 Request Timeout`）：https://datatracker.ietf.org/doc/html/rfc3261#section-17.1.1.2
- **RFC 3550 — RTP: A Transport Protocol for Real-Time Applications**（第 11 节 RTP over Network and Transport Protocols，规定默认使用偶数 UDP 端口传输 RTP、相邻奇数端口 `+1` 传输 RTCP）：https://datatracker.ietf.org/doc/html/rfc3550#section-11
- **RFC 4566 — SDP: Session Description Protocol**（`c=` 连接地址与 `m=` 媒体端口描述规范）：https://datatracker.ietf.org/doc/html/rfc4566

### 4.2 官方模块与工具文档

- **RTPengine Official Documentation — `rtpengine` Daemon Configuration & CLI Options**（`--port-min`、`--port-max`、`--delete-delay`、`--timeout`、`--silent-timeout`、`--offer-timeout`、`--final-timeout`、`--max-sessions`、`--listen-http`）：https://rtpengine.readthedocs.io/en/latest/rtpengine.html
- **RTPengine Official Documentation — CLI & HTTP Control (`/cli`, `/metrics`)**：https://rtpengine.readthedocs.io/en/latest/cli.html
- **OpenSIPS Official Documentation — `rtpengine` Module**（`rtpengine_offer()` 返回值语义、`rtpengine_delete()` 在 `failure_route` 中的资源释放规范）：https://opensips.org/html/docs/modules/3.4.x/rtpengine.html
- **OpenSIPS Official Documentation — `tm` Module**（`failure_route` 触发机制与本地 `408` 超时处理）：https://opensips.org/html/docs/modules/3.4.x/tm.html
- **Linux Kernel Documentation — IP Sysctl (`ip-sysctl.rst`)**（`net.ipv4.ip_local_port_range` 与临时端口分配机制）：https://docs.kernel.org/networking/ip-sysctl.html

### 4.3 相关 GitHub Issue（排查排除参考）

- **sipwise/rtpengine Issue #2164** — *Socket leak: when the second port of an RTP/RTCP pair fails to bind, the first is never closed*（本次通过 `even=6286 / odd=6286` 奇偶对账已确认未触发该 FD 泄漏）：https://github.com/sipwise/rtpengine/issues/2164
