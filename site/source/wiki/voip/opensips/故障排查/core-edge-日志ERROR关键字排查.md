---
title: Core/Edge 日志 ERROR 关键字排查
date: '2026-06-18 18:57:31'
permalink: voip/opensips/故障排查/core-edge-日志ERROR关键字排查/
categories:
  - VoIP
  - OpenSIPS
tags:
  - SIP
  - OpenSIPS
  - 故障排查
  - jsbc
  - opensips
  - core
  - edge
  - troubleshooting
  - log
updated: '2026-06-18 18:57:31'
collection: {profile: wiki, id: voip}
---

# Core/Edge 日志 ERROR 关键字排查

> 在 `/var/log/opensips` 中搜索 `ERROR:` 即可过滤所有报错。

## 基础过滤

```bash
grep "ERROR:" /var/log/opensips
```

## 查看上下文

`ERROR:` 是结论行，原因在前面，因此 `-B`（向上）比 `-A`（向下）更有用。

```bash
# 前 30 行（推荐）
grep -B 30 "ERROR:" /var/log/opensips

# 前后各 30 行
grep -B 30 -A 30 "ERROR:" /var/log/opensips

# 前后各 N 行（等价写法）
grep -C 30 "ERROR:" /var/log/opensips
```

| 参数 | 含义 |
|---|---|
| `-B N` | 前 N 行（Before） |
| `-A N` | 后 N 行（After） |
| `-C N` | 前后各 N 行（Context） |
| `-n` | 顺便打印行号 |
| `--color=always` | 高亮 `ERROR:` |

## 相关文档

- [JSBC-SIP错误响应分析](voip/opensips/故障排查/JSBC-SIP错误响应分析/) — 各 4xx/5xx 响应码的触发条件与解决方案
- [sngrep-可视化抓包工具](voip/工具类/sngrep-可视化抓包工具/) — SIP 信令可视化抓包
