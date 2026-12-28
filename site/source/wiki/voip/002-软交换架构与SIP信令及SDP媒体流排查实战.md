---
title: 软交换架构与SIP信令及SDP媒体流排查实战（002）
date: '2026-12-25 20:04:30'
permalink: voip/002-软交换架构与SIP信令及SDP媒体流排查实战/
categories:
  - VoIP
  - 故障排查
tags:
  - SIP
  - SDP
  - RTP
  - 软交换
  - 抓包排查
updated: '2026-12-25 20:04:30'
collection: {profile: wiki, id: voip}
---

# 软交换架构回顾、SIP 信令故障排查实战与 SDP 媒体流定位（002）

> **核心主题**：四层软交换架构（FS / Core / Edge / 终端）回顾、4 个典型 SIP 信令抓包排障实战（`0011` / `0020` / `0022` / `0023`）、抓包点反推与跨 Leg 排障思维，以及 UA 如何通过 SDP 确定 RTP 媒体流目标地址（含 NAT 私网 IP 错配导致单通/无声的真实案例）。  
> **脱敏说明**：文中所有公网 IP、内网 IP、域名及号码均已替换为 RFC 5737 / 示例数据。

---

## 核心知识点速览

1. **软交换四层架构与媒体绕行原则**：SIP 信令经过 `FS ↔ Core ↔ Edge ↔ 终端(ext/gw)`，而 **RTP 媒体流完全不经过 Core（SIP 信令层）**，直接在 `FS ↔ Edge ↔ 终端` 之间双向传输。
2. **SIP 故障排查三步前置法**：拿到抓包后先判断 **① 抓包位置**（通过节点列位置与特征端口反推）→ **② Leg 类别**（分机侧 leg 还是中继侧 leg）→ **③ 呼叫方向**（呼入还是呼出），再定位响应码根因。
3. **特征端口识别规律**：内部节点中，**FS 特征端口为 `8629`**，**Core / Edge 内部 SIP 端口为 `18627`**；`sngrep` 流程图里能同时看到左右两侧交互的**中间列**即为抓包所在机器。
4. **跨 Leg 错误透传与抓包边界**：在一个节点上看到的 4xx 错误，既可能是下游直接产生，也可能是 FS 另一条 Leg（如 `bLeg`）失败后经 FS 透传回 `aLeg`。看不到根因时，必须沿着信令链向 **Core**（双 Core 场景需两台都抓）或 **Edge** 下钻抓包。
5. **并非所有 `302` 都是故障**：`0011.pcap` 中话机返回 `302 Moved Temporarily` 属于话机侧异常转移配置；而 `0022.pcap` 中 Core 返回 `302 LCR Redirect` 属于正常的**双呼/分机离线转手机（`bindPhone`）**业务逻辑。
6. **SIP `100 Trying` 时延基准**：正常节点收到 `INVITE` 后应在 **< 0.5 秒**（通常 `0.01s` 级别）内回复 `100 Trying` / `100 Giving a try`；超过 `0.5s`（RFC 3261 T1 定时器）即触发 `INVITE` 重传，若延迟达 2 秒往往指向**节点自身高负载（如 CPU 过载）**或下游无响应。
7. **SDP 决定 RTP 发送目的地**：通话双方通过 SIP 报文携带的 SDP 中 **`c=IN IP4 <IP>`**（连接地址）与 **`m=audio <PORT>`**（媒体端口）协商 RTP 发送目标。NAT 场景下若 SBC 在发往公网网关的 SDP 中误填**内网私网 IP**，将导致公网侧回传的 RTP 无法路由，出现收不到语音流的问题。

---

## 一、软交换网络架构回顾

以**手工外呼**场景为例，梳理四层软交换架构中的 SIP 信令流向与 RTP 媒体流向。

![软交换网络架构3](/voip/images/002_sip_sdp_troubleshooting/01_softswitch_architecture.png)

### 1.1 四层架构与组件职责

| 层级 | 组件标识 | 常见角色与特征端口 | 核心职责 | 是否经过 RTP 媒体流 |
| :--- | :--- | :--- | :--- | :---: |
| **媒体处理层** | `fs1` | FreeSWITCH（如 `:8629`） | 呼叫控制、放音/录音、桥接 aLeg 与 bLeg 媒体流 | **是** |
| **SIP 信令层** | `core1`、`core2` | Core / OpenSIPS（如 `:18627`） | SIP 路由决策、LCR 重定向、中继/分机寻址 | **否（纯信令）** |
| **媒体代理层** | `edge1`、`edge2` | Edge / SBC（如 `:18627`、`:6001`） | 边界代理、NAT 穿越、RTP 媒体中继转发 | **是** |
| **终端设备层** | `ext1`、`gw1` | 分机话机（如 `:5060`）、中继网关（如 Avaya / VOS） | 坐席终端接入、运营商/外部中继对接 | **是** |

### 1.2 手工外呼的信令路径与双向 RTP 媒体路径

在手工外呼流程中：
1. **建立 aLeg（分机侧 leg）**：`fs1` 先发起呼叫，经 `core1 → edge1 → ext1` 振铃并接通坐席分机。
2. **建立 bLeg（中继侧 leg）**：坐席接听后，`fs1` 发起外呼，经 `core2 → edge2 → gw1` 呼叫外部用户网关。
3. **双向 RTP 媒体流桥接**：
   - `fs1` 本身在通话桥接时不产生人声，而是负责转发两侧媒体流。
   - **用户声音 → 坐席听到**：`gw1 → edge2 → fs1 → edge1 → ext1`
   - **坐席声音 → 用户听到**：`ext1 → edge1 → fs1 → edge2 → gw1`
   - **关键特性**：`core1` 与 `core2` **完全不经过媒体流**；而 `fs1 ↔ edge`、`edge ↔ ext1/gw1` 每一段链路上的 RTP 均为**双向**，抓包时应能同时看到收发两个方向的 RTP 流。

<pre class="mermaid">
flowchart TB
    subgraph L1["媒体处理层"]
        fs1["fs1 (FreeSWITCH)"]
    end

    subgraph L2["SIP 信令层（无 RTP 媒体流）"]
        core1["core1"]
        core2["core2"]
    end

    subgraph L3["媒体代理层"]
        edge1["edge1 (SBC)"]
        edge2["edge2 (SBC)"]
    end

    subgraph L4["终端设备层"]
        ext1["ext1 (坐席分机)"]
        gw1["gw1 (外部网关/中继)"]
    end

    fs1 -- "SIP aLeg" --> core1
    core1 -- "SIP aLeg" --> edge1
    edge1 -- "SIP aLeg" --> ext1

    fs1 -- "SIP bLeg" --> core2
    core2 -- "SIP bLeg" --> edge2
    edge2 -- "SIP bLeg" --> gw1

    gw1 -. "RTP (用户→坐席)" .-> edge2
    edge2 -. "RTP" .-> fs1
    fs1 -. "RTP" .-> edge1
    edge1 -. "RTP (用户→坐席)" .-> ext1

    ext1 -. "RTP (坐席→用户)" .-> edge1
    edge1 -. "RTP" .-> fs1
    fs1 -. "RTP" .-> edge2
    edge2 -. "RTP (坐席→用户)" .-> gw1
</pre>

---

## 二、SIP 信令故障排查实战（4 个典型抓包案例）

### 2.1 通用排查前置框架与 `sngrep` 常用命令

打开任何一份 SIP 抓包文件，**不要一上来就盲目看报错码**，而应按固定步骤建立上下文：

1. **打开抓包文件**：
   ```bash
   sngrep -cr -I pcap/0011.pcap
   sngrep -cr -I pcap/0020.pcap
   sngrep -cr -I pcap/0022.pcap
   sngrep -cr -I pcap/0023.pcap
   ```
   > `-c` 仅统计呼叫会话，`-r` 包含 RTP 包分析，`-I <file>` 从离线 pcap 文件读取。
2. **反推抓包节点**：`sngrep` 详单中同时与左侧、右侧两方存在交互的**中间列**即为抓包机器；结合端口号（FS `:8629`、Core/Edge `:18627`、外部终端/网关为 `:5060` 或其他端口）即可还原 `FS / Core / Edge / 终端` 的拓扑角色。
3. **判定 Leg 类别与呼叫方向**：
   - **类别**：是**分机侧 leg**（如被叫为 `8003`、`8001` 等短号分机，或对端为话机）还是**中继侧 leg**（如对接 Avaya / 运营商网关、被叫为外线号码）？
   - **方向**：是**呼入（Inbound）**还是**呼出（Outbound）**？不同类别和方向对应的路由与业务逻辑完全不同。

---

### 2.2 案例一：`0011.pcap` — 话机侧无条件呼叫转移导致 `302 Moved Temporarily`

#### 基本信息与角色定位
- **Call-ID**：`c36d2e35-4993-1238-369c-005056950ecd`
- **拓扑节点**：
  - `10.0.10.98:18627`（Core）
  - `10.0.10.101:18627`（**Edge，抓包节点**）
  - `10.0.4.27:5060`（坐席亿联话机）
- **类别与方向**：被叫为 `8003@tenant-a.example.com`，对端为话机（`:5060`），属于 **分机侧 leg / 系统呼出到分机**。

#### 信令交互与关键报文

<pre class="mermaid">
sequenceDiagram
    participant Core as Core (10.0.10.98:18627)
    participant Edge as Edge 抓包点 (10.0.10.101:18627)
    participant Phone as Yealink 话机 (10.0.4.27:5060)

    Core->>Edge: INVITE (SDP) [sip:8003@tenant-a.example.com]
    Edge-->>Core: 100 Giving a try
    Edge->>Phone: INVITE (SDP)
    Phone-->>Edge: 100 Trying
    Phone-->>Edge: 302 Moved Temporarily (Contact: sip:1@tenant-a.example.com:5060, Diversion: unconditional)
    Edge->>Phone: ACK
    Edge-->>Core: 302 Moved Temporarily
    Core->>Edge: ACK
</pre>

话机返回的关键 SIP 响应原文：
```sip
SIP/2.0 302 Moved Temporarily
Via: SIP/2.0/UDP 10.0.10.101:18627;branch=z9hG4bKdee1.906741.0
Via: SIP/2.0/UDP 10.0.10.98:18627;rport=18627;received=10.0.10.98;branch=z9hG4bKdee1.d53c65f.0
From: "8003" <sip:8003@10.0.10.45>;tag=Z2t81p2F0e3N
To: <sip:8003@tenant-a.example.com>;tag=742615555
Call-ID: c36d2e35-4993-1238-369c-005056950ecd
CSeq: 9239695 INVITE
Contact: <sip:1@tenant-a.example.com:5060>
User-Agent: Yealink SIP-T19P_E2 53.80.0.130
Diversion: <sip:8003@tenant-a.example.com>;reason=unconditional
Content-Length: 0
```

#### 根因与处理结论
- **根因明确在话机终端侧**：亿联话机（`Yealink SIP-T19P_E2`）主动回复 `302 Moved Temporarily`，并携带 `Diversion: <sip:8003@tenant-a.example.com>;reason=unconditional` 和 `Contact: <sip:1@tenant-a.example.com:5060>`。
- **排查动作**：直接检查坐席话机本机配置（是否误开启了**无条件呼叫转移 / Forward** 或**免打扰 DND** 等本地设置），关闭异常转移即可，无需怀疑平台侧路由。

---

### 2.3 案例二：`0020.pcap` — Avaya 中继呼入遇 `402 No Route` / `485 route ambiguous!` 与跨 Leg 抓包盲区

#### 基本信息与角色定位
- **Call-ID**：`801833d1fcfae9183e35d8e05600`
- **拓扑节点**（通过端口反推）：
  - `10.0.200.10:22977`：非 `18627`/非 FS 端口，且报文头含 `User-Agent: Avaya CM/R016x.03.0.141.0` 和 `Alert-Info: <cid:internal@sip.example.com>;avaya-cm-alert-type=internal`，识别为**外部 Avaya CM 中继**。
  - `10.0.10.21:18627`：**Edge（抓包节点，位于中间列）**。
  - `10.0.10.98:18627`：**Core**（响应携带 `Server: WSS`）。
- **类别与方向**：Avaya CM 呼叫 `sip:8999@sip.example.com`，属于 **中继侧 leg / 呼入（Inbound）**。

#### 信令交互

<pre class="mermaid">
sequenceDiagram
    participant Avaya as Avaya CM (10.0.200.10:22977)
    participant Edge as Edge 抓包点 (10.0.10.21:18627)
    participant Core as Core (10.0.10.98:18627)

    Avaya->>Edge: INVITE (SDP) [sip:8999@sip.example.com]
    Edge-->>Avaya: 100 Giving a try
    Edge->>Core: INVITE (SDP)
    Core-->>Edge: 402 No Route
    Core-->>Edge: 485 route ambiguous! (Server: WSS)
    Edge->>Core: ACK (x2)
    Edge-->>Avaya: 402 No Route
    Avaya->>Edge: ACK
</pre>

#### 核心排查思维：为什么仅靠 Edge 抓包无法最终定责？
本包抓在 **Edge** 上，看到 Core 回复了 `402 No Route` 与 `485 route ambiguous!`。虽然从经验看 `485 route ambiguous!`（路由歧义/无法识别目标路由）极大概率是 **Core 路由配置问题**，但在严谨排障中存在**两种截然不同的发生链路**：

1. **可能 A（当前 leg 本身出错）**：`core1` 收到 Edge 发来的 `INVITE` 后，还没发给 FS，自己在当前呼入 leg 上就因路由表问题直接回了 `402` / `485`。
2. **可能 B（跨 leg 错误透传）**：`core1` 实际已把 `INVITE` 正常送给 `fs1`；`fs1` 接着发起另一条 `bLeg` 请求给 `core2`（或同台 Core）；`bLeg` 路由失败收到 `402` / `485` 后，`fs1` 将该错误原因透传回 `aLeg`，再经 `core1` 返回给 `edge1`！

> **实战结论**：
> - 在 **Edge** 上抓包无法区分错误发生在 Core 内部还是跨 Leg 透传，**下一步必须到 Core 上抓包**。
> - 在 **双 Core 架构（`core1` + `core2`）** 下，若一个 leg 经 `core1`、另一个 leg 经 `core2`，必要时需**两台 Core 同时抓包**才能看到完整的跨 Leg 根因。

---

### 2.4 案例三：`0022.pcap` — 正常的 `302 LCR Redirect`（双呼转手机）与下游 `480`

#### 基本信息与角色定位
- **拓扑节点**：
  - `10.0.20.112:8629`：**FreeSWITCH**（特征端口 `8629`，`User-Agent: FreeSWITCH-mod_sofia/1.4.26~64bit`）
  - `10.0.20.210:18627`：**Core（抓包节点，位于中间列）**（`Server: WSS V0.12.6.0`）
  - `10.0.20.48:18627`：**Edge**
- **包含两条关联呼叫**：
  1. **Call 1（`DIVERTED`）**：Call-ID `93576c0f-2c4a-1238-9494-02627b0d6c58` — FS 呼分机 `8001@tenant-b.example.com`，携带自定义头 `bindPhone: 913900000001`。
  2. **Call 2（`BUSY`）**：Call-ID `93580831-2c4a-1238-9494-02627b0d6c58` — FS 按重定向目标外呼手机 `913900000001`。

#### 信令交互

<pre class="mermaid">
sequenceDiagram
    participant FS as FreeSWITCH (10.0.20.112:8629)
    participant Core as Core 抓包点 (10.0.20.210:18627)
    participant Edge as Edge (10.0.20.48:18627)

    Note over FS,Core: Call 1: 呼叫分机 8001（分机离线，触发双呼/手机绑定逻辑）
    FS->>Core: INVITE sip:8001@tenant-b.example.com (含 bindPhone: 913900000001)
    Core-->>FS: 302 LCR Redirect (Contact: sip:913900000001@10.0.20.210:18627)
    FS->>Core: ACK

    Note over FS,Edge: Call 2: FS 遵从 302 重定向，改呼坐席手机号
    FS->>Core: INVITE sip:913900000001@10.0.20.210:18627
    Core-->>FS: 100 Giving a try
    Core->>Edge: INVITE (SDP)
    Edge-->>Core: 100 Giving a try
    Edge-->>Core: 480 Temporarily Unavailable
    Core->>Edge: ACK
    Core-->>FS: 480 Temporarily Unavailable
    FS->>Core: ACK
</pre>

#### 关键认知与排查结论
1. **纠正误区——并非所有 `302` 都是异常**：
   - 与 `0011.pcap` 话机异常返回 `302 Moved Temporarily` 不同，本例中 Core 返回的 `302 LCR Redirect` 是**正常的业务机制**：当 FS 呼叫分机 `8001` 并携带 `bindPhone: 913900000001` 头，而分机不在线时，Core 通过 `302 LCR Redirect` 引导 FS 转拨坐席绑定的手机号。
2. **真正的问题点在 Call 2 的 `480 Temporarily Unavailable`**：
   - 该 `480` 是由 Edge（`10.0.20.48:18627`）返回给 Core 的。
   - 由于当前包抓在 **Core** 上，无法判断 `480` 是 Edge 自身拒绝，还是下游中继/运营商网关返回给 Edge 的。
   - **下一步**：必须登录 **Edge（`10.0.20.48`）** 抓包，检查 Edge 与外部网关之间的交互。

---

### 2.5 案例四：`0023.pcap` — `INVITE` 多次重传、延迟近 2 秒回复 `100` 并超时 `408`

#### 基本信息与角色定位
- **整体现象**：`0023.pcap` 共记录 **27 通呼叫，全部为 `REJECTED`**（多台 FS 如 `.104` / `.105` / `.141` / `.142` 发往同一套 Core → Edge 均失败）。
- **典型呼叫 Call-ID**：`f99095a1-4251-1238-3086-00505695fc2a`（外呼手机号 `913900000002@tenant-c.example.com`，中继侧 leg / 呼出）
- **拓扑节点**：
  - `10.0.60.105:8629`：**FS**
  - `10.0.60.102:18627`：**Core（抓包节点，位于中间列）**
  - `10.0.60.101:18627`：**Edge**

#### 精确时间轴分析

| 时间戳 | 方向 | 信令报文 | 间隔与异常解读 |
| :--- | :--- | :--- | :--- |
| `11:13:47.315325` | `FS → Core` | `INVITE (SDP)` | FS 发起外呼 |
| `11:13:47.322550` | `Core → FS` | `100 Giving a try` | 耗时 **7.2 ms**（**正常基准**） |
| `11:13:47.322622` | `Core → Edge` | `INVITE (SDP)` | Core 首次转发给 Edge |
| `11:13:47.895601` | `Core → Edge` | `INVITE (SDP)` | **+0.573 s**：未收到 `100`，触发第 1 次重传（T1=0.5s） |
| `11:13:48.999625` | `Core → Edge` | `INVITE (SDP)` | **+1.104 s**：仍未收到 `100`，触发第 2 次重传（2×T1=1s） |
| `11:13:49.290547` | `Edge → Core` | `100 Giving a try` | 距首次 `INVITE` 延迟 **1.968 s**（严重异常！） |
| `11:13:49.407407` | `Edge → Core` | `100 Giving a try` | 对应第 2 个重传 `INVITE` |
| `11:13:50.053375` | `Edge → Core` | `100 Giving a try` | 对应第 3 个重传 `INVITE` |
| `11:13:50.431287` | `Edge → Core` | `408 Request Timeout` | Edge 最终返回请求超时 |
| `11:13:50.431816` | `Core → FS` | `408 Request Timeout` | Core 透传超时给 FS（随后双方 `ACK`） |

#### 根因分析与下一步动作
- **SIP 正常响应基线**：收到 `INVITE` 后，代理节点应立即在 **< 0.5 秒**（正常约 `0.01s`）内回复 `100 Trying` / `100 Giving a try` 以抑制上游重传。
- **本案两大高度可疑点**：
  1. **Edge 自身严重过载**：连本地立刻就能返回的 `100 Giving a try` 都拖延了接近 **2 秒**才陆续发出 3 个，强烈指向 Edge 主机负载过高（如 **CPU 飙高**、进程阻塞、事件循环卡顿）。
  2. **下游中继网关异常/无响应**：导致 Edge 转发后等不到回包而触发 `408 Request Timeout`，且全量外呼大面积 `REJECTED`。
- **下一步**：立即登录 **Edge（`10.0.60.101`）** 一方面检查系统资源（CPU/内存/IO/进程状态），另一方面在 Edge 上抓包观察 Edge 与下游网关之间的信令交互。

---

### 2.6 四个信令案例横向对比总结

| 抓包文件 | 抓包位置 | Leg 类别与方向 | 关键现象 / 响应码 | 真实性质与下一步动作 |
| :--- | :--- | :--- | :--- | :--- |
| `0011.pcap` | Edge (`10.0.10.101`) | 分机侧 / 呼出 | 亿联话机回 `302 Moved Temporarily`（`reason=unconditional`） | **话机本地配置问题**：检查话机呼叫转移/DND 设置 |
| `0020.pcap` | Edge (`10.0.10.21`) | 中继侧 / 呼入 (Avaya CM) | Core 回 `402 No Route` + `485 route ambiguous!` | **疑似 Core 路由问题或跨 Leg 透传**：必须到 **Core**（双 Core 需两台）抓包确认 |
| `0022.pcap` | Core (`10.0.20.210`) | 分机侧 → 转中继侧 / 呼出 | 先 `302 LCR Redirect`（正常 `bindPhone`），后 Edge 回 `480` | `302` 属正常双呼逻辑；针对 `480` 需到 **Edge (`10.0.20.48`)** 抓包看下游网关 |
| `0023.pcap` | Core (`10.0.60.102`) | 中继侧 / 呼出 | Core 重传 `INVITE` 2 次，Edge 延迟 ~2s 回 3 个 `100` 后回 `408` | **高度怀疑 Edge 过载（CPU 高）或下游网关无响应**：到 **Edge (`10.0.60.101`)** 查负载并抓包 |

---

## 三、UA 如何知道媒体流（RTP）应该发往何处？—— SDP 与 NAT 单通排查实战

### 3.1 基础原理：SDP 决定 RTP 发送的 IP 与端口

在四层架构中，当 `edge2` 将 `INVITE` 发送给外部网关 `gw1` 并建立通话后：
- `gw1` 如何知道应该把自己的 RTP 语音流发往 `edge2` 的**哪个 IP、哪个端口**？
- `edge2` 又如何知道应该把 RTP 语音流发往 `gw1` 的**哪个 IP、哪个端口**？

答案全在 SIP 报文（`INVITE`、`183 Session Progress`、`200 OK`）携带的 **SDP（Session Description Protocol）** 中：
- **`c=IN IP4 <IP地址>`**（Connection Information）：宣告本端接收 RTP 媒体流的目标 IP。
- **`m=audio <端口号> RTP/AVP <编解码列表>`**（Media Description）：宣告本端接收音频 RTP 的 UDP 端口号及编码（如 `8` = `PCMA/8000` 即 G.711A）。

因此，**排查语音无声、单通或抓不到某方向 RTP 包时，首要动作就是核对双方 SIP 报文中的 SDP `c=` 和 `m=` 字段！**

---

### 3.2 实战案例：SBC 对接公网 VOS2009 时 SDP 误填私网 IP 导致收不到媒体流

#### 环境与故障现象
- **Call-ID**：`cdaeb9c6-5eb1-123b-2da2-005056840acc`
- **拓扑节点**（示例公网 IP 使用 RFC 5737 文档网段）：
  - `10.0.68.114:18627`：内网 Core / 上游媒体侧
  - `10.0.69.197:6001`：**SBC / Edge（抓包节点，位于内网 NAT 后）**
  - `203.0.113.94:18200`：**公网 VOS2009 网关**（`Server: VOS2009 V2.1.7.00`）
- **故障现象**：
  - 整通呼叫的 SIP 信令流程（`INVITE → 100 → 183 Session Progress → 200 OK → ACK → BYE → 200 OK`）**完全正常**。
  - 但在 `sngrep` 的 RTP 视图中，仅看到内网侧向 SBC 发了 `RTP (g711a) 14833` 包，而 **SBC 与公网 VOS2009 之间完全没有双向 RTP 互通（SBC 收不到 VOS2009 发来的语音流）**。

#### 双向 SDP 关键字段对比

| 维度 | SBC → VOS2009 (`INVITE`) | VOS2009 → SBC (`183 Session Progress`) |
| :--- | :--- | :--- |
| **发送方网络属性** | 内网 SBC（经公网 NAT 出口 `198.51.100.150`） | 公网 VOS2009 (`203.0.113.94:18200`) |
| **SDP `o=` 行** | `o=wms 1654327701 1654327702 IN IP4 10.0.69.37` | `o=- 26095 26095 IN IP4 203.0.113.94` |
| **SDP `c=` 行（媒体 IP）** | **`c=IN IP4 10.0.69.37`（错误！私网内网 IP）** | `c=IN IP4 203.0.113.94`（正常公网 IP） |
| **SDP `m=` 行（媒体端口）** | `m=audio 20030 RTP/AVP 8 101 13` | `m=audio 26374 RTP/AVP 8 101` |
| **关键佐证 (`Via` 头)** | — | `Via: ... 10.0.69.197:6001;...;received=198.51.100.150` |

SBC 发往 VOS2009 的问题 `INVITE` 片段：
```sip
INVITE sip:13900000003@203.0.113.94:18200 SIP/2.0
Via: SIP/2.0/UDP 10.0.69.197:6001;branch=z9hG4bK76f3.0acbe5.0
From: "80005003" <sip:80005003@sip.example.com>;tag=5HZ26FZ4B0S
To: 13900000003 <sip:13900000003@callee.example.com>
Call-ID: cdaeb9c6-5eb1-123b-2da2-005056840acc
Contact: <sip:10.0.69.197:6001;did=352.14056eb>
Content-Type: application/sdp

v=0
o=wms 1654327701 1654327702 IN IP4 10.0.69.37
s=wms
c=IN IP4 10.0.69.37
t=0 0
m=audio 20030 RTP/AVP 8 101 13
a=nortpproxy:yes
a=rtpmap:8 PCMA/8000
a=rtpmap:101 telephone-event/8000
a=fmtp:101 0-16
a=rtpmap:13 CN/8000
a=sendrecv
```

#### 根因剖析与修复方案

<pre class="mermaid">
flowchart LR
    SBC["内网 SBC<br/>10.0.69.197:6001"] -- "1. INVITE 携带错误 SDP:<br/>c=IN IP4 10.0.69.37<br/>m=audio 20030" --> NAT["NAT 网关<br/>公网出口 IP: 198.51.100.150"]
    NAT --> VOS["公网 VOS2009<br/>203.0.113.94:18200"]
    VOS -. "2. 按 SDP 向私网 IP<br/>10.0.69.37:20030 发 RTP<br/>（公网不可路由，直接丢弃！）" .-> DROP["❌ 无法到达 SBC"]
</pre>

- **根因**：SBC 位于内网 NAT 之后，对接公网的 VOS2009（`203.0.113.94`）。但在发给 VOS2009 的 `INVITE` 中，SDP 的 `c=IN IP4` 填报了一个**内网私网地址 `10.0.69.37`**（端口 `20030`）。公网 VOS2009 按 SDP 指示把 RTP 包发往私网 IP `10.0.69.37:20030`，在公网中根本无法路由，因此 SBC 永远收不到对端回传的 RTP 媒体流。
- **修复方法**：检查 SBC 启动参数，将其对接公网侧的**公网映射 IP（NAT Advertised IP）**修正为真实的公网映射地址（例如该例 `Via` 中 VOS2009 实际感知的 `received=198.51.100.150`）。修正后，SDP `c=IN IP4` 正确携带公网 IP + 端口 `20030`，公网 VOS2009 的 RTP 经 NAT 准确转发到内网 SBC，语音流立即恢复正常。

---

## 四、实战排查速查清单

| 排查场景 | 关键检查项 | 判断标准 / 动作 |
| :--- | :--- | :--- |
| **定位抓包机器** | `sngrep` 列位置 + 端口号 | 中间列即抓包点；`:8629`=FS、`:18627`=Core/Edge、`:5060`/其他=话机或外网网关 |
| **遇到 `302` 重定向** | 区分发起方与头字段 | 话机返回 + `Diversion: unconditional` → 查话机本地设置；Core 返回 `302 LCR Redirect` + `bindPhone` → 正常双呼转手机逻辑 |
| **Edge 抓包见 Core 回 `402`/`485`** | 警惕跨 Leg 透传 | 不在 Edge 盲猜，直接到 **Core（双 Core 均抓）** 抓包区分 `aLeg` 与 `bLeg` 根因 |
| **Core 抓包见 Edge 回 `480`** | 看不到 Edge 下游 | 到 **Edge** 上抓包区分是 Edge 自身拒绝还是外网中继/网关返回 |
| **出现 `INVITE` 重传与 `408`** | 计算 `INVITE → 100` 时延 | 正常应 `< 0.5s`（约 `0.01s`）；若延迟达 `1~2s` 才回多个 `100`，优先排查 **Edge CPU/负载** 并在 Edge 抓包查网关 |
| **信令正常但单通 / 无声** | 检查双向 `INVITE`/`183`/`200` 的 SDP | 核对 `c=IN IP4` 与 `m=audio`：跨公网 NAT 通信时绝不能向公网对端通告内网私网 IP，可结合对端回包 `Via` 中的 `received=` 辅助核对真实公网 IP |
