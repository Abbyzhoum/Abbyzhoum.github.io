---
title: "Kafka 录音事件未生成录音记录"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/recording/kafka-no-recording/
description: "录音事件服务增加到三个实例后，出现录音记录缺失。先看消费组是否分配到分区以及 offset 是否推进；LAG 为零需要结合消息是否已生产和业务日志解释。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 录音与事件同步
tags:
  - 软交换排错
  - 录音
---

录音事件服务增加到三个实例后，出现录音记录缺失。先看消费组是否分配到分区以及 offset 是否推进；LAG 为零需要结合消息是否已生产和业务日志解释。

```sh
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group recording-worker
kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic call_event --from-beginning --group recording-debug
```

原业务要求每个服务独立接收事件，将组名改为可配并按服务隔离后恢复。若架构要求实例分担工作，则共享同一个消费组，排查分区分配及幂等处理。

[返回 录音与事件同步](/voip/troubleshooting/recording/)
