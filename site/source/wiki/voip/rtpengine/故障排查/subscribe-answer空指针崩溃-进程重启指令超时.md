---
title: subscribe-answer空指针崩溃-进程重启指令超时
date: '2026-09-03 18:36:27'
permalink: voip/rtpengine/故障排查/subscribe-answer空指针崩溃-进程重启指令超时/
categories:
  - VoIP
  - RTPEngine
tags:
  - RTPEngine
  - RTP
  - 故障排查
updated: '2026-09-03 18:36:27'
collection: {profile: wiki, id: voip}
---

# rtpengine subscribe answer 空指针崩溃 —— 进程重启与指令超时

> **排查方向：==rtpcommand-go 侧指令超时 → gdb 解析 rtpengine.core（`bt full`）→ 按空指针帧 + cookie 与指令发起方日志毫秒对齐，锁定触发指令==**
>
> **涉及日志**
>
> | 项目 | 值 |
> | --- | --- |
> | 崩溃时间 | 2026-09-01 18:00:02.637 |
> | 崩溃节点 | 192.168.96.181:7890（ng 控制端口） |
> | 崩溃 call | `b8e7be52-208e-1240-93b4-fa163e43e00d` |
> | 触发指令 | subscribe answer（cookie `QboawbSgDdI0Jz`，与 rtpcommand-go 超时请求一致） |
> | 日志来源 | rtpcommand-go 超时日志 + rtpengine.core（gdb `bt full`） |
>
> **rtpcommand-go 侧**
> ```log
> 18:00:03.637  ERROR  [udpClient]  读取响应报错  {"traceId": "ubCCCRQA", "error": "read udp4 192.168.64.84:47251->192.168.96.181:7890: i/o timeout"}   ★ 触发崩溃的那条指令（cookie QboawbSgDdI0Jz）
> 18:00:03.637  WARN   [udpClient]  读取rtpengine响应超时  {"重传": 1}            ← 重传 2~5 同毫秒内全部失败（write … i/o timeout）
> 18:00:03.637  ERROR  [udpClient]  subscribe answer命令失败  {"rtpType": "c-rtp"}  ← 该通话客户侧订阅失败
> 18:00:03.637  DEBUG  /remote/monitor-call  {"latency": 1.001446333}             ← 等满 1 秒读超时后放弃
> ```
>
> **rtpengine core（`gdb rtpengine rtpengine.core`，bt full 摘录）**
> ```log
> #0  monologue_subscribe_answer (dst_ml=0x7fc3b8ae3b60, flags=0x7fc3da21e710, streams=<optimized out>) at ./call.c:3457
>         src_ml_media_it = 0x0                                                       ← 源 monologue media 迭代器为空
>         ms = <error reading variable ms (Cannot access memory at address 0x0)>      ★ 空指针解引用
>         mls = {head = 0x7fc3da21e6c0, tail = 0x8e88e367a, length = 1}               ← tail 为非法地址，media 关联链表异常
> #1  call_subscribe_answer_ng (…) at ./call_interfaces.c:3865
>         call_id = "b8e7be52-…", from_tag = "4606904f3f08bc5e", to_tag = "3efbfe50-…"
>         sdp = "v=0 … c=IN IP4 192.168.52.164 … m=audio 11215 RTP/AVP 8"，allow_transcoding = 1
>         cmd_start = {tv_sec = 1788256802, tv_usec = 637092}                          ← = 01 日 18:00:02.637，与日志毫秒级对齐
> #2  control_ng_process_payload … #5  udp_listener_incoming                          ← 崩溃线程即 ng 控制线程，同步处理
> ```
>
> **关键观察**
> 1. cmd_start 微秒 637092 ↔ 日志 18:00:03.637 减去 1 秒读超时：**不是进程先死导致超时，而是该指令处理过程中当场 SIGSEGV**，rtpcommand-go 等满 deadline 才报错
> 2. cookie / call-id / SDP 三者与 rtpcommand-go 日志完全对应 → 触发器锁定为这条 subscribe answer
> 3. 5 次重传与首次超时同一毫秒：Go socket deadline 是绝对时间，过期后重传必然瞬时失败 —— 重传机制对进程崩溃场景无效
> 4. 进程重启后内存中全部 call 状态丢失，该节点存量通话媒体中断、订阅关系需重建

## 0. 原因分析

**根因**：subscribe answer 处理函数 `monologue_subscribe_answer`（call.c:3457）空指针解引用 —— `src_ml_media_it = 0x0`、`ms` 读取地址 0x0。目标 monologue 与对端 monologue 的 media 关联缺失/异常（`mls.tail` 已是非法地址）仍继续迭代，即订阅的 to-tag 对侧媒体信息不存在时未判空。典型触发场景：

- 对端 tag 的 monologue 已被并发删除（同 call 的 unsubscribe/delete 与 subscribe answer 竞态）
- 双方 media 数量/类型不匹配，关联表残缺后仍走配对逻辑

**故障链**：subscribe answer 指令到达 → call.c:3457 空指针 SIGSEGV → 进程崩溃、systemd 拉起重启 → 节点全部 call 状态丢失、存量通话媒体中断 → rtpcommand-go 1 秒读超时 + 5 次重传失败。

## 1. 排障步骤（core dump 解析实录）

```bash
# ① 确认崩溃与重启时间，排除 OOM
systemctl status rtpengine
journalctl -u rtpengine --since "17:55" | grep -iE "segv|signal|core|started|oom"

# ② gdb 解析（二进制必须与生成 core 的进程同版本）
gdb rtpengine rtpengine.core
(gdb) bt                        # 崩溃线程调用栈
(gdb) bt full                   # 带局部变量 —— 本例定位到 ms / src_ml_media_it 空指针
(gdb) frame 1 && p flags->call_id / p flags->to_tag   # 读指令上下文
(gdb) thread apply all bt       # 其余线程（本例崩溃线程即控制线程）
```

**gdb 常用命令速查（core dump 解析）**

```bash
gdb /usr/sbin/rtpengine rtpengine.core      # 打开 core；先 set pagination off 免翻页中断

# ―― 调用栈 ――
(gdb) bt                          # 崩溃线程调用栈（快速看崩在哪）
(gdb) bt full                     # 带局部变量 —— 本例定位 ms / src_ml_media_it 空指针
(gdb) bt full 5                   # 只展开栈顶 5 帧的局部变量，输出少
(gdb) frame 1                     # 切到 1 号帧（f 1）；frame 0 回栈顶
(gdb) up / down                   # 在相邻帧间上下移动
(gdb) info frame                  # 当前帧的地址、返回地址、栈帧布局

# ―― 变量与内存 ――
(gdb) info locals                 # 当前帧全部局部变量
(gdb) info args                   # 当前帧入参（flags、dst_ml 等）
(gdb) p ms                        # 打印变量；报 "Cannot access memory at 0x0" 即空/野指针
(gdb) p *dst_ml                   # 解引用打印结构体全部字段
(gdb) p flags->to_tag             # 打印结构体指定字段（本例读出 call-id / tag / sdp）
(gdb) p/x mls                     # 十六进制打印（看指针/位标志时用）
(gdb) p *(struct call_monologue *)0x7fc3b8ae3b60   # 把裸地址强转成结构体查看
(gdb) x/16xg 0x7fc3da21e6c0       # 按地址查内存：16 个 8 字节十六进制（xb=单字节 / xs=字符串 / xi=指令）
(gdb) x/s flags->call_id          # 把指针当字符串读

# ―― 线程与崩溃现场 ――
(gdb) thread apply all bt         # 全部线程调用栈（找死锁/多线程竞态时必看）
(gdb) info threads                # 线程列表，* 标记崩溃线程
(gdb) p $pc                       # 崩溃指令地址
(gdb) x/i $pc                     # 反汇编崩溃处那一条指令
(gdb) disas                       # 反汇编当前函数整段（确认对哪个指针解引用）
(gdb) info registers              # 寄存器组；SIGSEGV 时配合 si/di 看访存地址

# ―─ 源码与符号 ――
(gdb) list                        # 显示当前帧源码上下文（l 减号往上看）
(gdb) list call.c:3457            # 直接跳到崩溃行
(gdb) info sharedlibrary          # 加载的共享库及符号是否就绪
(gdb) info symbol 0x7fc3...       # 地址反查符号
```

**解读三步**：栈顶第一个业务帧（#0）定崩溃函数与源码行 → `bt full` 读空指针变量与 flags 里的 call-id/tag/sdp 锁定触发指令 → 与指令发起方日志按 cookie + 毫秒时间对齐确认因果。栈全是地址无符号 = 二进制缺 debug 信息或与 core 版本不匹配（`bt` 无函数名时先 `file`/`info sharedlibrary` 核对版本，再装对应 debuginfo 包）。

## 2. 修复方案

- **根因修复**：升级到包含该判空修复的 rtpengine 版本（对照 changelog 中 subscribe/answer 类 crash 修复项），或自行在 `monologue_subscribe_answer` 补判空
- **触发面收敛**：rtpcommand-go 对同一 call-id 的 unsubscribe / delete 与 subscribe answer 串行化，避免对端 monologue 被并发删除后仍发起订阅
- **兜底**：systemd `Restart=always` + `LimitCORE=infinity`；确认 `kernel.core_pattern` 可写；rtpcommand-go 读超时后重置 deadline 再重传（否则重传对进程死亡场景全部瞬时失败）

## 3. 验证修复

1. 复现触发序列（同一 call 先 delete/unsubscribe 再立刻 subscribe answer）压测，进程不再崩溃，journalctl 无新 core 记录
2. 正常通话 subscribe request/answer 全链路返回 `result: ok`
3. 演练自愈：`kill -SEGV` 后确认 systemd 自动拉起、core 正常生成且 gdb 可解析

## 4. RFC 与参考文档

### 4.1 协议
- **RFC 3550**（RTP/RTCP）：rtpengine 转发的媒体协议
- **RFC 4566**（SDP）：subscribe answer 中 SDP 的处理
- rtpengine 官方 wiki：ng control protocol（bencode over UDP，即 7890 端口指令；subscribe request/answer 语义）

### 4.2 工具
- gdb 官方文档：Examining a core file（bt / frame / thread 用法）
- systemd 文档：Restart 策略、LimitCORE 与 core_pattern 配合
