---
title: jsbc 新增监控
date: '2026-07-17 10:25:05'
permalink: voip/project/jsbc/jsbc-新增监控/
categories:
  - VoIP
  - JSBC
tags:
  - JSBC
updated: '2026-07-17 10:25:05'
collection: {profile: wiki, id: voip}
---


## 版本要求

- **JSBC 版本** >= 24.8.1
- **监控版本** >= 1.12

## 部署 opensips-exporter 采集器

在 **JSBC 所在机器**上用 docker 部署监控采集器 opensips-exporter。

### 1. 修改 Makefile 中的 IP 和端口

在 Makefile 中按实际环境修改以下变量：

```makefile
# rtpengine/rtpredirect 的地址
rtpengineIP=1.2.3.4
# rtpengine 的 http 端口, 默认 7892
# rtpredirect 默认 7894
rtpenginePort=7892
# jsbc 的地址
opensipsIP=1.2.3.4
# jsbc 的 http 端口
opensipsPort=6005
# 监控的监听端口
listenPort=8080
```

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `rtpengineIP` | rtpengine / rtpredirect 的地址 | — |
| `rtpenginePort` | rtpengine 的 http 端口（rtpredirect 默认 7894） | 7892 |
| `opensipsIP` | jsbc 的地址 | — |
| `opensipsPort` | jsbc 的 http 端口 | 6005 |
| `listenPort` | 监控采集器的监听端口 | 8080 |

### 2. Makefile 中的 monitor target

```makefile
monitor:
	-docker rm -f monitor;
	docker run -d --network host \
	    -e enableRtpengine="yes" \
	    -e rtpengineIP="$(rtpengineIP)" \
	    -e rtpenginePort="$(rtpenginePort)" \
	    -e opensipsIP="$(opensipsIP)" \
	    -e opensipsPort="$(opensipsPort)" \
	    -e listenPort="$(listenPort)" \
	    --name monitor \
	    --restart always \
	    harbor:5000/wecloud/opensips-exporter-go:1.1.0
```

> 说明：`-docker rm -f monitor` 前的 `-` 是 make 语法，表示忽略该命令的错误——首次运行时容器不存在，`rm` 会失败，加 `-` 避免中断构建。

### 3. 启动监控

```bash
make monitor
```

启动后，监控采集器会在 `listenPort`（默认 8080）上暴露 metrics。

## 创建监控项

opensips-exporter 服务启动后，在**运营管理平台 → 告警设置**页面中，如果没有 jsbc 监控项，则新增。操作如图：

![5130bd13-64fd-4fdd-8f0b-9f8ac4f40747_capture](/voip/images/5130bd13-64fd-4fdd-8f0b-9f8ac4f40747_capture.jpg)

## 查看监控数据

监控数据链路：**opensips-exporter（采集） → Prometheus（抓取/存储） → Grafana（展示）**。

### Prometheus：查看采集状态

opensips-exporter 启动后由 Prometheus 抓取，先在 Prometheus 确认 target 是否正常：

1. 访问 Prometheus 地址（如 `http://<prometheusIP>:9090`）
2. 顶部菜单进入 **Status → Targets**
3. 在下拉框选择 jsbc 相关 job 名（如 `jbac_62`）即可

![prometheus-targets](/voip/images/prometheus-targets.jpg)

| 列 | 含义 |
|----|------|
| **Endpoint** | exporter 暴露的 metrics 地址，如 `http://<jsbcIP>:8080/metrics/prom` |
| **State** | `UP`（Healthy）= 抓取正常；`DOWN`（Unhealthy）= 抓取失败 |
| **Last Scrape** | 上次抓取距今时间 |
| **Scrape Duration** | 抓取耗时 |
| **Error** | 抓取失败原因，常见 `context deadline exceeded`（网络不通 / exporter 未启动） |

> 如果 target 显示 `DOWN` 且报 `context deadline exceeded`，优先检查：jsbc 机器上 monitor 容器是否运行（`docker ps | grep monitor`）、`listenPort`（默认 8080）是否对 Prometheus 可达。

也可在 Prometheus 的 **Graph** 页面直接查询指标验证，例如 `up{job=~".*jbac.*"}`。

### Grafana：查看监控仪表盘

监控数据最终在 Grafana 仪表盘查看：

1. 登录 Grafana，左侧导航进入 **Dashboards**
2. 进入 **Wellcloud** 文件夹，在列表中找到 **JSBC** 仪表盘

![grafana-dashboards](/voip/images/grafana-dashboards.jpg)

3. 进入 JSBC 仪表盘，顶部选择数据源（**prometheus**）、监控项（如 **内网jsbc监控**）和具体实例，右上角设置时间范围（默认 Last 30 minutes）

![grafana-jsbc-overview](/voip/images/grafana-jsbc-overview.jpg)

JSBC 仪表盘主要面板：

| 面板 | 主要指标 |
|------|---------|
| **OpenSIPS 总览** | 内存上限、运行时间、内存使用率、内存使用率峰值、会话数、注册数、负载、负载(all) |
| **媒体转发总览** | 会话数、端口占用率 |

> 指标为 0 或空白时，先回到 Prometheus Targets 确认对应实例的 target 是 UP，再检查 Grafana 顶部「实例」选择框是否选对了具体实例。

## 相关文档

- [jsbc 部署](voip/project/jsbc/jsbc-部署/)
