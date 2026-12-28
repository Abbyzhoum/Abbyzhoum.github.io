---
title: 软交换培训第一课：SIP 核心概念与软交换架构
date: '2026-12-25 20:04:00'
permalink: voip/01-软交换培训第一课-SIP核心概念与软交换架构/
categories:
  - VoIP
  - SIP 协议
tags:
  - SIP
  - 软交换
  - OpenSIPS
  - FreeSWITCH
updated: '2026-12-25 20:04:00'
collection: {profile: wiki, id: voip}
---

# 软交换培训课程（第一课）：SIP 核心概念与软交换架构

> - **课程定位**：软交换体系培训第 1 课（系列笔记）
> - **覆盖主题**：SIP 协议基础、软交换三层架构、核心组件与容器部署、CTI 完整链路与典型呼叫模型
> - **脱敏说明**：文中涉及的 IP、域名与号码均已替换为 RFC 5737 / 示例内网地址。

---

## 核心知识点速览

1. **SIP 报文与排查关键头域**：SIP 是类 HTTP 纯文本协议，由起始行、SIP 头域（允许同名重复，6 个必填字段：`Via`、`From`、`To`、`Max-Forwards`、`Call-ID`、`CSeq`）和可选 Body（多为 SDP）组成；实战中看**主叫看 `From`**、看**被叫与前缀看起始行 `Request-URI`**、看**终端类型/故障归属看 `User-Agent`**、区分**事务看 `CSeq`**、串联**对话看 `Call-ID`**。
2. **事务（Transaction）与对话（Dialog）**：单个事务包含 1 个请求 + 0~N 个临时响应（`1xx`）+ 0~N 个最终响应（`2xx`–`6xx`）；对 `2xx` 成功响应的 `ACK` 是**独立事务**，对非 `2xx` 失败响应的 `ACK` 与原 `INVITE` 属于**同一事务**；多个 `Call-ID` 相同的事务组成一个 Dialog。
3. **四大 SIP 逻辑角色**：Proxy（代理转发，对应 Edge/Core）、Redirect Server（`302` 重定向，用于分机不在线转手机/双呼）、Registrar（注册服务器，Core 维护 AOR 与 Contact 的**一对一**绑定；不注册可当主叫呼出，但不能当被叫接听）、B2BUA（背靠背用户代理，对应 FreeSWITCH，隔离 LegA/LegB）。
4. **软交换三层架构与信令/媒体分离铁律**：
   - **媒体处理层（FS）**：每 Pod 1 个 `FreeSWITCH` 容器，处理录音、转码、IVR、TTS/MRCP 与呼叫控制。
   - **信令处理层（Core）**：每 Pod 1 个 `OpenSIPS` 容器，处理注册、FS 负载均衡（`load_balance`）、中继选择/备份、DID 映射、主被叫改写与双呼。
   - **边界处理层（Edge）**：每 Pod 2 个容器（`OpenSIPS` + `RTPengine/RTPproxy`），分为**分机侧 Edge** 与**中继侧 Edge**，负责访问控制（未配置中继直返 `403`）、NAT 穿透与媒体中继。
   - **核心铁律**：**语音流（RTP）不经过 Core**，直接在 `FS <-> Edge(RTPengine/RTPproxy) <-> 终端/中继` 之间双向传输；排查卡顿、丢包、无声必须在 **Edge 或 FS** 抓包，在 Core 上抓不到任何语音流。
5. **五种呼叫模型与抓包剪枝法**：先建立的呼叫腿为 `LegA`，后建立的为 `LegB`；手工外呼先打分机（`LegA=ext, LegB=trunk`），自动/预测外呼先打客户（`LegA=trunk, LegB=ext`，配合 FS 侧 `DA` 模块识别彩铃/空号）；`sngrep` 只能看相邻节点信令，若 `LegA` 未建通则无需排查 `LegB`。

---

## 一、课程目标与能力要求

本系列课程旨在让研发与运维团队具备独立定位和处理软交换生产故障的能力：

| 序号 | 培训目标 | 典型实战能力要求 |
| :--- | :--- | :--- |
| 1 | 独立分析 SIP 信令问题 | 通过抓包准确判断是谁发起挂断、挂断原因，以及问题归属（中继 / FreeSWITCH / 分机终端） |
| 2 | 独立处理语音质量问题 | 定位通话卡顿、单通、无声或丢包具体发生在哪一跳网络节点 |
| 3 | 掌握 OpenSIPS / FreeSWITCH 维护手段 | 核对 OpenSIPS 内存（如 `dispatcher`）与数据库配置是否一致、熟练使用 OpenSIPS MI 管理接口及 FS 常用维护命令 |
| 4 | 看懂 Core / Edge 路由脚本 | 理解类似 Shell 风格的 OpenSIPS 路由脚本逻辑，能根据脚本定位路由行为 |
| 5 | 熟练使用抓包与网络排障工具 | 熟练操作 `sngrep`、`wireshark`、`nc`、`tcpdump` 等核心分析利器 |

---

## 二、SIP 核心概念

### 2.1 SIP 协议特点与基本呼叫流程

SIP（Session Initiation Protocol）是**纯文本协议**，在消息格式和响应码设计上高度参考了 HTTP 协议。一次典型的成功通话流程如下：

<pre class="mermaid">
sequenceDiagram
    participant A as 主叫端 (如 Tesla / FS)
    participant B as 被叫端 (如 Marconi / 话机)

    A->>B: INVITE (发起呼叫，通常携带 SDP)
    B-->>A: 180 Ringing (振铃，可持续数秒)
    B-->>A: 200 OK (被叫应答，携带 SDP)
    A->>B: ACK (仅 INVITE 的最终响应需要 ACK 确认)
    Note over A,B: Media Session (双向 RTP 媒体流建立，通话中无需信令)
    B->>A: BYE (任一方发起挂断)
    A-->>B: 200 OK (确认挂断，会话结束)
</pre>

![SIP基本概念与典型呼叫流程](/voip/images/01-sip-softswitch-arch/01_sip_basic_callflow.png)

**快速区分请求与响应**：只需看报文**第一行（起始行）**：
- **请求（Request）**：`方法名 + Request-URI + SIP/2.0`，例如 `INVITE sip:800003@10.0.2.31:5060 SIP/2.0`。
- **响应（Response）**：`SIP/2.0 + 状态码 + 原因短语`，例如 `SIP/2.0 200 OK`。

---

### 2.2 SIP 消息组成部分与核心头域

每一条 SIP 报文由 **3 个部分**组成，其中前两部分必填，Body 可选：

1. **起始行（Start-Line，必填）**：标明请求方法与目标地址，或响应状态码。
2. **SIP 头域（Headers，必填）**：由多行 `Key: Value` 构成。**注意：SIP 头域不是严格意义上的唯一键字典，允许同名头域重复出现**（例如报文经过多个代理节点后会出现多个 `Via` 头）。
3. **SIP Body（消息体，可选）**：与头域之间通过**一个空行**分隔，长度由 `Content-Length` 指定，常见类型为 `Content-Type: application/sdp`（用于协商媒体 IP、端口与编解码，如 PCMU/PCMA/GSM）。

#### SIP 请求必填的 6 个字段与排查实战用法

| 字段 | 是否必填 | 协议作用 | 实战排障要点 |
| :--- | :--- | :--- | :--- |
| `Via` | 必填 | 记录请求经过的每一个 SIP 节点，响应沿 `Via` 栈原路返回 | 每经过一个节点追加一条 `Via`，可追溯完整信令路径 |
| `From` | 必填 | 标识请求发起方（逻辑主叫），携带 `from-tag` | **排查主叫号码看 `From`** |
| `To` | 必填 | 标识逻辑被叫，响应阶段由被叫补齐 `to-tag` | 虽表示被叫，但**实际路由提取被叫号码与呼叫前缀通常看起始行 `Request-URI`** |
| `Max-Forwards` | 必填 | 防止路由环路（A→B→A 死循环） | 初始值常为 `70`，每经 1 跳减 1（见 `69` 即已过 1 跳）；脚本可设阈值（如 `<10`）拒收防环 |
| `Call-ID` | 必填 | 呼叫的全局唯一标识 | 串联同一通话（Dialog）内所有事务的唯一键值 |
| `CSeq` | 必填 | `序号 + 方法名`（如 `6304560 INVITE`） | **区分同一通话内不同事务（Transaction）的唯一权威依据** |
| `User-Agent` | 常用参考 | 标识发送端的设备/软件类型 | **定位报错归属的利器**：看到 `480`/`5xx` 时直接看响应的 `User-Agent`，立即可判断是 FS（如 `FreeSWITCH-mod_sofia`）、话机还是中继网关返回的错误 |

#### 抓包报文对照示例

```http
# 左侧：FS 发出的 INVITE 请求（摘录）
INVITE sip:800003@10.0.2.31:5060 SIP/2.0
Via: SIP/2.0/UDP 10.0.10.98:18627;rport=18627;received=10.0.10.98
Record-Route: <sip:10.0.10.101:18627;lr;received=sip:10.0.2.31:5060>
Max-Forwards: 69
From: "80003" <sip:80003@10.0.10.43>;tag=y20K6N39683vD
To: <sip:800003@sip.example.com>
Call-ID: f92b77b6-142f-1238-3ebe-00505695d413
CSeq: 6304560 INVITE
Contact: <sip:10.0.10.98:18627;did=807.a08b1f81>
Call-Info: <Answer-After=0>
User-Agent: WMS-mod_sofia/1.4.26~64bit
Content-Type: application/sdp
Content-Length: 276

v=0
c=IN IP4 10.0.10.43
m=audio 27826 RTP/AVP 0 8 3 101 13
```

```http
# 右侧：话机返回的 200 OK 响应（摘录）
SIP/2.0 200 OK
Via: SIP/2.0/UDP 10.0.10.101:18627;branch=z9hG4bK7fc6.55001e62.0
Via: SIP/2.0/UDP 10.0.10.98:18627;rport=18627;received=10.0.10.98;branch=...
Record-Route: <sip:10.0.10.101:18627;ftag=y20K6N39683vD;lr>
From: "80003" <sip:80003@10.0.10.43>;tag=y20K6N39683vD
To: <sip:800003@sip.example.com>;tag=636030409
Call-ID: f92b77b6-142f-1238-3ebe-00505695d413
CSeq: 6304560 INVITE
Contact: <sip:800003@10.0.2.31:5060>
User-Agent: Hion S320P 2.5.591.84
Content-Type: application/sdp
Content-Length: 240

v=0
c=IN IP4 10.0.2.31
m=audio 10092 RTP/AVP 0 8 101
```

---

### 2.3 SIP 消息类型（请求方法）与响应类型

![SIP消息类型与响应类型](/voip/images/01-sip-softswitch-arch/03_sip_methods_responses.png)

#### 常见请求方法（加粗为日常高频重点）

| 方法 | 频率 | 含义与业务场景说明 |
| :--- | :--- | :--- |
| **`INVITE`** | 高频 | 创建新呼叫或更新已有呼叫（re-INVITE，例如话机点击**保持 Hold / 取回 Resume** 发出的仍是 `INVITE`） |
| **`ACK`** | 高频 | 确认 `INVITE` 的最终响应（**只有 `INVITE` 需要 `ACK`，其余所有 SIP 方法都不需要 `ACK`**） |
| **`BYE`** | 高频 | 挂断**已经接通**的电话 |
| **`CANCEL`** | 高频 | 取消**振铃中（尚未接通）**的呼叫（处于 `180`/`183` 阶段，如主叫取消或 FS 检测到对方异常主动撤回呼叫） |
| **`REGISTER`** | 高频 | 分机终端向注册服务器注册地址 |
| **`NOTIFY`** | 高频 | 状态通知（生产中常用于发给分机实现**分机自动应答/自动接听**） |
| `INFO` | 低频 | 发送呼叫中带内消息（如活跃探测、DTMF 等） |
| `MESSAGE` | 低频 | 发送文本消息 |
| `PRACK` | 低频 | 对可靠临时响应（`180`/`183`）的确认 |
| `PUBLISH` | 低频 | 更新发布状态信息 |
| `SUBSCRIBE` | 低频 | 订阅状态事件通知 |
| `UPDATE` | 低频 | 在会话建立前或会话中更新 Dialog 媒体参数 |

#### 响应码分类

- **临时响应（Provisional，`1xx`）**：表示请求仍在处理中，最终结果**尚不确定**。
  - `100 Trying`：节点已收到请求正在转发/处理
  - `180 Ringing`：对端正在振铃
  - `183 Early Media`：早期媒体（如彩铃、运营商语音提示）
- **最终响应（Final，`2xx`–`6xx`）**：表示事务由不确定走向**确定状态**。
  - `2xx`：成功响应（如 `200 OK`）
  - `3xx`：重定向（如 `301`/`302 Moved`）
  - `4xx`：客户端错误（如 `400 Bad Request`、`403 Forbidden`、`404 Not Found`、`480 Temporarily Unavailable`、`487 Request Terminated`）
  - `5xx`：服务端错误
  - `6xx`：全局错误

---

### 2.4 事务（Transaction）与对话（Dialog）

#### 事务（Transaction）核心规则
- 一个事务包含：**有且仅有一个 SIP 请求** + **0 个或多个临时响应（`1xx`）** + **0 个或多个最终响应（`2xx`–`6xx`）**。
- **ACK 的归属边界（易错考点）**：
  - 针对**成功响应（`2xx`）**发出的 `ACK`，算作一个**单独的事务**。
  - 针对**失败响应（非 `2xx`，如 `404`/`487`）**发出的 `ACK`，算作**与原 `INVITE` 相同的事务**。

#### 实战技巧：如何在复杂 `sngrep` 信令图中区分事务？

在真实抓包中，不同请求与响应经常交织出现。例如：呼叫建立过程中 `INVITE -> 100 Trying -> 180 Ringing` 尚未结束，服务端又发了一个 `NOTIFY` 让分机自动接听，紧接着返回了一个 `400 Bad Request`，随后又返回 `200 OK (SDP)`。

- **错误做法**：仅凭肉眼顺序或“后面还有带 SDP 的 200 OK”去猜测 `400 Bad Request` 属于谁（在多 re-INVITE / 多 NOTIFY 穿插场景极易误判）。
- **唯一正确做法**：点开报文详情核对 **`CSeq`（序号 + 方法名）**——**相同 `CSeq` 值的消息必定属于同一个事务**！若 `400 Bad Request` 的 `CSeq` 方法为 `NOTIFY`，则它响应的是 `NOTIFY`，与 `INVITE` 事务无关。

![SIP事务定义与sngrep区分方法](/voip/images/01-sip-softswitch-arch/04_sip_transaction_cseq.png)

#### 对话（Dialog）定义
- 一个 **Dialog** 由多个 **`Call-ID` 相同**的事务组成。
- 一次完整的成功呼叫（Dialog）通常至少包含 3 个事务：`INVITE` 事务（`INVITE` + `100` + `180` + `200 OK`） + `ACK` 独立事务 + `BYE` 事务（`BYE` + `200 OK`）。

---

### 2.5 四大 SIP 网络实体角色与 `call-leg`

| SIP 角色 | 职责定义 | 系统对应组件 | 典型业务/排查特征 |
| :--- | :--- | :--- | :--- |
| **Proxy（代理服务器）** | 位于两个节点/网络之间转发 SIP 信令，类似 Nginx 反向代理 | **Edge**、**Core** | 在 `sngrep` 中呈现三列交互（如 `10.0.1.210:18627 <-> 10.0.1.40:18627 <-> 203.0.113.13:53395`），透传 `INVITE`/`180`/`200`/`ACK`/`BYE` |
| **Redirect Server（重定向服务器）** | 不直接转发呼叫，而是回复 `302`（或 `301`）告知主叫新的目标地址，由主叫回复 `ACK` 后重拨新地址 | **Core** | **分机不在线转手机 / 双呼**：FS 呼叫分机给 Core，Core 发现分机离线但库中绑定了坐席手机，回复 `302` 携带手机号，FS 回 `ACK` 后重新拨打手机 |
| **Registrar（注册服务器）** | 将 **AOR**（分机号，对应 `To` 头）与 **Contact**（终端 IP:Port）绑定，供后续呼入寻址 | **Core** | SIP 协议支持一个 AOR 绑定多个 Contact，但**本系统限制为一 一绑定** |
| **B2BUA（背靠背用户代理）** | 居中模拟两个独立 UA，分别与通话两端建立独立会话，两端互不知晓对方真实地址 | **FreeSWITCH** | 将一次完整通话拆分为至少两条独立的呼叫腿（`LegA` / `LegB`） |

> **高频考核题：分机不注册，能不能打电话？**
> - **答案：可以作为主叫呼出，但不能作为被叫接听。**
> - **原理**：注册的唯一目的是向服务端（Core）登记自己的 `Contact` 网络地址，以便别人呼叫该分机时能找到它。只要分机配置了 Edge 地址且分机号和密码正确（`INVITE` 呼出时同样会触发鉴权），不注册也能直接呼出；但未注册时服务端查不到地址，无法接收来电。

#### `call-leg`（LegA 与 LegB）概念与排查法

- **命名规则**：一次通话中，**先建立起来的那条呼叫腿称为 `LegA`**，**后建立起来的那条称为 `LegB`**。
- **级联挂断特性**：两条腿由 FS 桥接在一起，**任意一条腿挂断或失败，都会引发整个呼叫挂断**。
- **排查剪枝原则**：遇到外呼秒挂等问题时，**先查 `LegA`**。如果 `LegA` 根本没有建立成功，系统根本不会发起 `LegB`，此时无需去排查 `LegB`；若 `LegA` 已接通，再重点排查 `LegB`（如 Core 未匹配到中继前缀或中继网关报错）。

---

## 三、软交换三层架构与相关组件

### 3.1 软交换三层架构

系统采用清晰的**三层解耦架构**，将媒体计算、核心路由信令与网络边界安全隔离：

![软交换三层架构](/voip/images/01-sip-softswitch-arch/05_softswitch_3tier_arch.png)

| 架构层级 | 对应服务 | 核心功能模块 | 关键业务/运维说明 |
| :--- | :--- | :--- | :--- |
| **媒体处理层** | 媒体服务器（FreeSWITCH 集群） | `录音服务`、`转码服务`、`呼叫控制`、`TTS服务`、`MRCP服务`、`呼叫路由`、`IVR交互` | 负责所有媒体编解码、语音交互、DA 检测与通话桥接 |
| **信令处理层** | SIP 核心服务（Core / OpenSIPS 集群，常为 2~4 节点） | `SIP注册`、`媒体负载均衡`、`中继选择`、`中继备份`、`主被叫改写`、`双呼`、`DID呼入选择` | 按号段选路由、主中继故障秒切备中继、将呼入 DID（如 `12345`）映射到目标租户技能组（如 `7001@tenant.example.com`）；**完全不处理媒体流** |
| **边界处理层** | SIP 边界服务（Edge / OpenSIPS + RTPengine） | `SIP代理服务`、`访问控制功能`、`媒体中继功能`、`NAT穿透` | 严格白名单准入控制，**未配置的新增中继呼入直接返回 `403`**；对外代理 RTP 并直接与 FS 交互 |

---

### 3.2 容器（Pod）部署形态与负载均衡机制

#### Kubernetes Pod 部署结构
- **FS Pod**：每个 Pod 运行 **1 个容器**（`FreeSWITCH`）。
- **Core Pod**：每个 Pod 运行 **1 个容器**（`OpenSIPS`），通常部署 2~3 个节点高可用。
- **Edge Pod**：每个 Pod 运行 **2 个容器**——`OpenSIPS`（负责 SIP 信令代理）+ `RTPengine / RTPproxy`（负责 RTP 媒体代理）。
- **Edge 业务分组隔离**：生产环境通常将 Edge 划分为两组——**分机侧 Edge**（专供分机注册与呼叫）与**中继侧 Edge**（专供外部网关 / SBC / VoS 对接）。

#### 集群调度与负载均衡机制

1. **呼入方向（外部/分机 → Edge → Core → FS）**：
   - 由 Core（OpenSIPS）的 **`load_balance`** 模块完成。
   - 在配置中定义各 FS 地址及并发容量（例如每台容量为 `500`）。Core 追踪每个 `dialog`，分配给某台 FS 后其剩余容量减 1，新呼入优先调度到当前负载更低的 FS。
2. **呼出方向（CTI → FS → Core → Edge）**：
   - FS 的选择由上层 **CTI（CMS）** 直接决定，不经过 Core 负载均衡。
   - FS 向外发信令选择哪台 Core，由 FreeSWITCH 的 **`mod_distributor`** 模块决定（配置所有 Core 地址，以近似轮询/随机方式分发）。
3. **跨物理机房 / 双中心调度**：
   - 默认架构运行在单 K8s 集群内；若遇双中心/多机房部署场景，可通过给 FS 打 **`tag`（标签）**，按标签将呼叫精准调度至指定中心的 FS 节点。

---

### 3.3 完整业务架构（CTI 层 + 软交换层）

完整呼叫中心系统分为上层 **CTI 业务控制层**与底层 **软交换信令/媒体层**：

<pre class="mermaid">
flowchart TD
    SDK["JS SDK (浏览器 WebClient)"]
    SDK -->|"http / websocket"| CTI

    subgraph CTI["CTI 业务控制层"]
        direction TB
        IVR["IVR-SERVICE"] -->|"http"| VMS["VMS"]
        VMS -->|"http"| CMS["CMS"]
        EXT["EXT/ASM"]
        KAFKA["kafka"]
        RCS["RCS"]
        IVR --- KAFKA
        VMS --- KAFKA
        CMS --- KAFKA
        EXT --- KAFKA
    end

    CMS -->|"ESL (Event Socket)"| FS["FS cluster (FreeSWITCH)"]
    RCS -->|"HTTP"| FS

    subgraph SS["软交换层"]
        FS -->|"SIP"| CORE["Core 集群 (OpenSIPS)"]
        CORE -->|"SIP"| EDGE_EXT["Edge 分机侧 (OpenSIPS + RTPengine)"]
        CORE -->|"SIP"| EDGE_TRK["Edge 中继侧 (OpenSIPS + RTPengine)"]
        FS -.->|"RTP 语音流 (不经 Core)"| EDGE_EXT
        FS -.->|"RTP 语音流 (不经 Core)"| EDGE_TRK
    end

    EDGE_EXT --> PHONE["分机 / 软电话"]
    EDGE_TRK --> TRUNK["网关 / SBC / VoS"]
</pre>

- **下行呼叫控制**：坐席在浏览器端通过 `JS SDK` 发送 HTTP 请求进入 CTI 层，最终由 **`CMS`** 通过 **`ESL`（Event Socket Library）** 统一调度底层 `FS cluster` 发起呼叫。
- **上行实时状态通知**：通话出现振铃、接通、挂断等状态变化时，FS 通过 `ESL` 上报事件给 `CMS`，CTI 层再经 **`WebSocket`** 实时推送至浏览器 `JS SDK`，驱动前端弹屏与状态刷新。
- **分工边界**：CTI 层专注业务逻辑与排队路由，软交换层专注 SIP 信令与 RTP 媒体传输。

---

## 四、呼叫模型与排障实战

### 4.1 为什么很难只靠一个抓包判断挂断原因？

- **`sngrep` 的视野局限**：在某个节点抓包只能看到它与相邻节点之间的交互（例如在 Edge 上只能看到 `Core <-> Edge <-> 网关`，完全看不到 `FS <-> Core`，也看不到另一条 Leg 的信令）。
- **双 Leg 联动机制**：一次完整通话由 `LegA` 和 `LegB` 组成，任一条 Leg 异常挂断都会触发 FS 挂断另一条 Leg。
- **排障规范**：定位复杂挂断问题时，务必综合分析**多节点 + 双 call-leg** 抓包；但若已确认 `LegA` 未建通，则可直接定位 `LegA` 故障，无需浪费时间追查 `LegB`。

---

### 4.2 五种呼叫类型的信令流与语音流

![五种呼叫类型的信令流与语音流](/voip/images/01-sip-softswitch-arch/07_call_types_signaling_media.png)

> **排障核心铁律**：
> - **信令流（实线）**：经过 `FS <-> Core <-> Edge <-> 分机/中继`（注意同一通话的 LegA 和 LegB 可能经过不同的 Core 节点）。
> - **语音流（虚线）**：**直接绕过 Core**，在 `FS <-> Edge(RTPengine/RTPproxy) <-> 终端/中继` 之间双向传输。因此排查**卡顿、丢包、无声**等媒体问题时，只能在 **FS** 或 **Edge** 抓包，Core 上没有任何语音流量！

| 呼叫类型 | 发起入口 | LegA 信令路径 | LegB 信令路径 | 业务特点与排障要点 |
| :--- | :--- | :--- | :--- | :--- |
| **1. 手工外呼** | 浏览器 `JS SDK` → CTI → FS | `FS -> Core -> Edge -> 分机(ext)` | `FS -> Core -> Edge -> 中继(trunk)` | **先打分机，再打客户**；客户振铃期间坐席需等待（5~10s），利用率相对较低 |
| **2. 自动外呼（预占/预测）** | 外呼任务 → CTI → FS | `FS -> Core -> Edge -> 中继(trunk)` | `FS -> Core -> Edge -> 分机(ext)` | **先打客户，接通后再转空闲坐席**，大幅提升坐席利用率；FS 内置 **`DA`** 模块检测早期媒体/彩铃，1~2 秒识别空号/关机/占线并主动挂断（若外呼秒挂，需排查是否被 DA 挂断） |
| **3. IVR 外呼** | 外呼任务 → CTI → FS | `FS -> Core -> Edge -> 中继(trunk)` | 无（单腿） | 客户接通后直接由 FS 播放预录语音通知，无需人工坐席介入 |
| **4. 双呼（双手机）** | CTI → FS | 1) `FS -> Core`<br>2) `Core -> FS (302 重定向)`<br>3) `FS -> Core -> Edge -> trunk (坐席手机)` | `FS -> Core -> Edge -> trunk (客户手机)` | 坐席分机绑定手机号，Core 返回 `302` 重定向后，LegA 和 LegB 均通过中继拨打手机 |
| **5. 话机 / 软电话直接外呼** | 分机/软电话直接拨号（不经 CTI 下发） | `ext -> Edge -> Core -> FS` | `FS -> Core -> Edge -> trunk` | 与手工外呼本质区别在于**不走 JS-SDK/CTI 触发**；因安全管控，很多租户禁止分机直呼，**Core 会按租户策略直接拦截拒绝** |

---

### 4.3 四大经典呼叫模型时序图

#### Inbound（呼入）核心时序（含 CTI 排队桥接）

<pre class="mermaid">
sequenceDiagram
    participant GW as 外部网关
    participant Edge as Edge
    participant Core as Core
    participant FS as FreeSWITCH
    participant CTI as CTI (CMS)
    participant Ext as 坐席分机

    Note over GW,CTI: a-leg (呼入建立与排队)
    GW->>Edge: 1. INVITE
    Edge->>Core: 2. INVITE
    Core->>FS: 3. INVITE (load_balance 选 FS)
    FS->>CTI: 4. ESL 事件通知
    CTI->>CTI: 5. 路由排队 / 选择空闲坐席

    Note over CTI,Ext: b-leg (桥接坐席分机)
    CTI->>FS: 6. bridge ESL 指令
    FS->>Core: 7. INVITE (mod_distributor 选 Core)
    Core->>Edge: 8. INVITE (查注册表定位 Edge)
    Edge->>Ext: 9. INVITE
</pre>

其余三种经典模型的 Leg 顺序对比：
- **话机/软电话直拨呼出**：`a-leg` 为 `分机 -> Edge -> Core -> FS`，`b-leg` 为 `FS -> Core -> Edge -> 网关`。
- **手工外呼（`JS SDK MakeCall`）**：CTI 下发指令给 FS，`a-leg` 为 `FS -> Core -> Edge -> 分机`，`b-leg` 为 `FS -> Core -> Edge -> 网关`。
- **预占预测外呼**：`a-leg` 为 `FS -> Core -> Edge -> 网关`，`b-leg` 为 `FS -> Core -> Edge -> 分机`。

---

## 五、常见问题 Q&A

### Q1：手工外呼（类型 1）和话机/软电话直接拨打（类型 5）有什么区别？
- **触发路径不同**：手工外呼是由坐席在页面点击呼叫，经 `JS-SDK -> CTI (CMS) -> FS` 下发控制，由 FS 主动向分机发起 `LegA`；而话机/软电话拨打是直接在终端按号拨出，信令直接从 `分机 -> Edge -> Core -> FS`，不经过 CTI 下发。
- **权限管控不同**：生产中较少开放终端直拨，部分客户要求禁止分机直接外呼；Core 支持租户级策略拦截，对未授权的终端直呼直接拒接。

### Q2：在坐席辅助等旁路抓包场景中，仅看 SIP 包能否区分呼入（Inbound）还是呼出（Outbound）？
- **SIP 协议现状**：标准 SIP 报文没有强制的“呼入/呼出”方向字段（例如手工外呼的 `LegA` 和 `LegB` 都是从 FS 发出的）。
- **Core 内部判断逻辑**：Core 根据被叫号码先查注册表——查得到则为已注册分机，查不到则匹配中继路由；外部网关/VoS 打进来的则统一进入 DID 呼入逻辑，因此 Core 自身非常清楚方向。
- **给旁路抓包方的工程建议**：在软交换侧（Core 或 FS）向 SIP 报文中**注入自定义扩展头域**（如 `X-Call-Direction` 等业务标识），外部解析程序读取该自定义头即可稳定区分 Inbound 与 Outbound。

---

## 六、推荐学习资料

1. **三本核心电子书**：
   - 《理解 SIP 协议》
   - 《Building Telephony Systems with OpenSIPS》
   - 《FreeSWITCH 权威指南》
2. **离线抓包练习命令**：
   ```bash
   sngrep -I pcap/0001.pcap
   ```
   终端示例报文关键字段参考（如 `487 Request Terminated` 抓包）：
   ```text
   Call-ID: 50056067-4e12-1238-40ac-005056952bc9
   CSeq: 9486774 INVITE
   User-Agent: WSS
   Reason: Q.850;cause=16;text="NORMAL_CLEARING"
   X-FS-Display-Name: Outbound Call
   ```
