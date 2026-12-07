---
title: "在 Pod 内定位 DNS 解析失败"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/platform/pod-dns/
description: "先确认容器可以启动。如需短时将配置里的服务域名换为地址来启动诊断环境，可使用当前有效地址，排查完成后恢复域名。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 部署与网络基础设施
tags:
  - 软交换排错
  - 运维
---

先确认容器可以启动。如需短时将配置里的服务域名换为地址来启动诊断环境，可使用当前有效地址，排查完成后恢复域名。

```sh
kubectl exec -n example pod-name -c container-name -- nslookup service.example.com
kubectl exec -n example pod-name -c container-name -- cat /etc/resolv.conf
```

核对实际容器名、Pod 的 DNS 配置、CoreDNS 的端点和日志。同一个域名分别在节点和 Pod 解析。仅当 DNS 服务通过 NodePort 或 LoadBalancer 暴露并采用本地转发策略时，再检查 `externalTrafficPolicy`。

[返回 部署与网络基础设施](/voip/troubleshooting/platform/)
