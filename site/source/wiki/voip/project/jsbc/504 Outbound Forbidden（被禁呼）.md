---
title: 504 Outbound Forbidden（被禁呼）
date: '2026-05-27 17:51:14'
permalink: voip/project/jsbc/504-Outbound-Forbidden（被禁呼）/
categories:
  - VoIP
  - JSBC
tags:
  - JSBC
updated: '2026-05-27 17:51:14'
collection: {profile: wiki, id: voip}
---


### 错误日志

```
May 26 23:36:06.485644 PRD-JSBC-02 opensips[384]: 1900 [INVITE <null> 192.168.11.111] 73dd1162-d3bb-123f-7cbe-fa163e3e78bc sip:80000003@192.168.11.71->sip:80000003@node-01.example.internal sip:80000003@192.168.57.124:25282;transport=ws;ob >>> new request from udp:192.168.11.111:18627
May 26 23:36:06.485693 PRD-JSBC-02 opensips[384]: 301 [INVITE <null> 192.168.11.111] 73dd1162-d3bb-123f-7cbe-fa163e3e78bc sip:80000003@192.168.11.71->sip:80000003@node-01.example.internal sip:80000003@192.168.57.124:25282;transport=ws;ob >>> fix nated via uri=192.168.32.143:18627
May 26 23:36:06.485712 PRD-JSBC-02 opensips[384]: 356 [INVITE <null> 192.168.11.111] 73dd1162-d3bb-123f-7cbe-fa163e3e78bc sip:80000003@192.168.11.71->sip:80000003@node-01.example.internal sip:80000003@192.168.57.124:25282;transport=ws;ob >>> set flag: FIX_SDP IS_FROM_INNER IS_FROM_NAT
May 26 23:36:06.485777 PRD-JSBC-02 opensips[384]: 1726 [INVITE <null> 192.168.11.111] 73dd1162-d3bb-123f-7cbe-fa163e3e78bc sip:80000003@192.168.11.71->sip:80000003@node-01.example.internal sip:80000003@192.168.57.124:25282;transport=ws;ob >>> reply 504 Outbound Forbbiden.
```

### 原因

被禁呼了，SBC 上的禁呼时间规则未全部勾选，导致呼叫被拒绝。

### 解决方法

在 jsbc-ui 界面中，进入 **禁呼时间规则** 配置页面，把所有规则全部勾选上。

### 日志关键信息

| 字段     | 值                                                |
| ------ | ------------------------------------------------ |
| 服务器    | PRD-JSBC-02                                      |
| 呼叫来源   | `192.168.11.111:18627`（经 NAT 转为 `192.168.32.143`） |
| 主叫     | `sip:80000003@192.168.11.71`                     |
| 被叫     | `sip:80000003@192.168.57.124:25282`（WebSocket）   |
| SIP 响应 | `504 Outbound Forbidden`                         |
