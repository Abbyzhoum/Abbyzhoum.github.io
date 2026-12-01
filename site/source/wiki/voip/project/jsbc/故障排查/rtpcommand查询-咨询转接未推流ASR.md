---
title: rtpcommand查询-咨询转接未推流ASR
date: '2026-07-21 16:12:03'
permalink: voip/project/jsbc/故障排查/rtpcommand查询-咨询转接未推流ASR/
categories:
  - VoIP
  - JSBC
tags:
  - JSBC
  - RTP
  - 故障排查
updated: '2026-07-21 16:12:03'
collection: {profile: wiki, id: voip}
---

# rtpcommand 查询咨询转接没有推流 ASR 的问题排查

## 问题现象

咨询转接（consultation transfer）后，ASR 收不到媒体流（识别不到语音）。需要用 rtpcommand 逐步查询 rtpengine 的媒体转发状态，从 callid 一路缩小到「哪个方向的媒体没推到 ASR」。

## 日志（排查步骤）

排查链路：**callid → tagId → sip call-id 查会话 → 收发字节定位方向**，逐级缩小范围。

### 步骤 1：按 callid 查询 rtpcommand

根据通话的 call-id，用 rtpcommand 查询当前会话，定位该通话在 rtpengine 中的会话。

![rtp-command-callid](/voip/images/rtp-command-callid.jpg)

### 步骤 2：拿到 tagId

从上一步结果中取出对应媒体 leg 的 tagId（tag），后续按 tag 区分不同媒体方向。

![rtp-tagId](/voip/images/rtp-tagId.jpg)

### 步骤 3：按 sip call-id 查 rtpengine 会话

用 sip call-id 查询 rtpengine 会话详情，确认 local / remote tag、媒体流是否建立、双方媒体地址与编解码是否协商一致。

![rtpengine-sipcallid](/voip/images/rtpengine-sipcallid.jpg)

### 步骤 4：查 rtpengine 收发字节，定位没推流的方向

查看该会话各 call leg 的收发字节 / 包统计：

- **已推流的 leg**：能看到实际推流的字节大小（`bytes` / `packets` 非 0 且持续增长），说明该方向媒体正常
- **没推流的 leg**：某方向 `bytes` / `packets` 为 0 且不增长 → 该方向没有媒体流

据此判断媒体是断在 caller→rtpengine，还是 rtpengine→ASR（或反向）。

![rtpengine-btyes](/voip/images/rtpengine-btyes.jpg)

## 原因

咨询转接场景下 ASR 收不到流，结合步骤 4 的字节统计，常见于：

- **媒体 leg 未正确关联**：转接后新的 leg 与 ASR 所在 leg 的 tag 没有正确关联，rtpengine 不向 ASR 推流
- **方向（SDP）变化**：转接触发的 re-INVITE 改变了媒体方向（如变成 sendonly / recvonly / inactive），rtpengine 按新方向不再向 ASR 转发
- **上游媒体未到达**：某侧 NAT / 地址不通，rtpengine 该方向收不到上游 RTP（对应方向 `bytes` 为 0）

## 修复

根据步骤 4 定位的断流方向：

- **caller→rtpengine 方向为 0**：排查转接后的 re-INVITE 是否正确下发、上游媒体地址是否可达 rtpengine
- **rtpengine→ASR 方向为 0**：排查转接后 ASR 所在 leg 的媒体挂载是否丢失或未重建（detect_speech / media bug 是否还挂在该 channel）

## 验证

重新执行步骤 4，确认原先为 0 的方向字节开始持续增长，ASR 端恢复接收语音、识别正常。

## RFC

- 在咨询转接流程的转接前 / 转接后分别采集 rtpengine 收发字节快照，对比转接前后哪些方向流量中断，便于一键定位
- 可把 rtpcommand 查询封装成脚本：输入 callid → 自动输出会话信息 + 各 leg 收发统计

## 相关文档

- [jsbc 部署](voip/project/jsbc/jsbc-部署/)
- [jsbc 新增监控](voip/project/jsbc/jsbc-新增监控/)
