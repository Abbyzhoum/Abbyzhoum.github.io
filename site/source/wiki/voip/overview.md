---
title: VoIP 通信技术文档
date: 2026-11-24 15:00
description: VoIP、SIP 协议与 OpenSIPS 故障排查的技术文档首页。
collection:
  profile: wiki
  id: voip
permalink: voip/
---

<a class="voip-home-feature" href="/voip/troubleshooting/">
  <span>
    <strong>软交换排错</strong>
    <span>按故障环节查找 SIP 信令、RTP 媒体、FreeSWITCH、录音与部署案例。</span>
  </span>
  <span aria-hidden="true">↗</span>
</a>

## 按主题浏览

{% grid bg:box w:300px gap:16px %}
<!-- cell -->
**SIP 协议**

信令流程、消息结构与 SDP/RTP 协议基础。

- [OSI 模型与语音协议对照](/voip/sip/osi-model-voice-protocols/)
- [SDP 中的 RTP 与 RTCP](/voip/sip/rtp-rtcp-in-sdp/)
- [SDP 协议详解](/voip/sip/sdp-protocol/)
- [SIP 组件详解](/voip/sip/sip-components/)
- [SIP Dialog 与 Transaction 详解](/voip/sip/sip-dialog-transaction/)
- [INVITE 请求与响应流程](/voip/sip/sip-invite-flow/)
- [SIP 消息类型详解](/voip/sip/sip-messages/)
- [SIP 响应码详解](/voip/sip/sip-response-codes/)
- [WebRTC 协议栈详解](/voip/sip/webrtc-protocols/)

<!-- cell -->
**FreeSWITCH**

安装部署、dialplan、MRCP 与真实故障复盘。

- [CentOS7安装FreeSWITCH](/voip/fs/CentOS7安装FreeSWITCH/)
- [FreeSWITCH呼入接入公司环境配置](/voip/fs/FreeSWITCH呼入接入公司环境配置/)
- [FreeSWITCH模块架构](/voip/fs/FreeSWITCH模块架构/)
- [XML配置注释问题处理](/voip/fs/XML配置注释问题处理/)
- [Dialplan 拨号计划](/voip/fs/dialplan/)
- [fs-cli命令行](/voip/fs/fs-cli命令行/)
- [macOS安装FreeSWITCH](/voip/fs/macOS安装FreeSWITCH/)
- [say 放音报错：Can't find language zh](/voip/fs/say-放音报错：Can-t-find-language-zh/)
- [488 Not Acceptable Here-SDP加密未解密问题](/voip/fs/故障排查/488-Not-Acceptable-Here-SDP加密未解密问题/)
- [FS主动发起挂断-EMS通话识别通话中](/voip/fs/故障排查/FS主动发起挂断-EMS通话识别通话中/)
- [MRCP头字段超1024上限-vendor-specific膨胀](/voip/fs/故障排查/MRCP头字段超1024上限-vendor-specific膨胀/)
- [Media bug add failed-挂断与ASR启动竞态](/voip/fs/故障排查/Media-bug-add-failed-挂断与ASR启动竞态/)
- [RECOGNIZE组装MRCPv2失败-vendor头超长](/voip/fs/故障排查/RECOGNIZE组装MRCPv2失败-vendor头超长/)
- [fs 启动有报错](/voip/fs/故障排查/fs-启动有报错/)
- [fs_cli连接问题](/voip/fs/故障排查/fs-cli连接问题/)
- [playback放音秒挂问题](/voip/fs/故障排查/playback放音秒挂问题/)
- [unhold-SDP-recvonly导致咨询分机收不到保持事件](/voip/fs/故障排查/unhold-SDP-recvonly导致咨询分机收不到保持事件/)
- [修改配置未生效](/voip/fs/故障排查/修改配置未生效/)
- [呼叫Abandoned-WRONG_CALL_STATE](/voip/fs/故障排查/呼叫Abandoned-WRONG-CALL-STATE/)
- [呼叫单侧无声音](/voip/fs/故障排查/呼叫单侧无声音/)
- [外呼失败-NORMAL_TEMPORARY_FAILURE](/voip/fs/故障排查/外呼失败-NORMAL-TEMPORARY-FAILURE/)
- [接通后秒挂-ICE-STUN编解码器问题](/voip/fs/故障排查/接通后秒挂-ICE-STUN编解码器问题/)
- [有通话时长无录音-短录音被丢弃](/voip/fs/故障排查/有通话时长无录音-短录音被丢弃/)

<!-- cell -->
**OpenSIPS**

动态路由、中继管理、SIP 错误码与抓包定位。

- [408 Request Timeout-网关信令不通](/voip/opensips/故障排查/408-Request-Timeout-网关信令不通/)
- [422-Session-Timer-Too-Small](/voip/opensips/故障排查/422-Session-Timer-Too-Small/)
- [484-Address-Incomplete](/voip/opensips/故障排查/484-Address-Incomplete/)
- [485-cr_route_failed-运营商ID重复](/voip/opensips/故障排查/485-cr-route-failed-运营商ID重复/)
- [499-Edge-Send-Timeout](/voip/opensips/故障排查/499-Edge-Send-Timeout/)
- [JSBC SIP 错误响应分析](/voip/opensips/故障排查/JSBC-SIP错误响应分析/)
- [REGISTER失败-Path头超255-SBC长域名累计](/voip/opensips/故障排查/REGISTER失败-Path头超255-SBC长域名累计/)
- [Core/Edge 日志 ERROR 关键字排查](/voip/opensips/故障排查/core-edge-日志ERROR关键字排查/)
- [Dispatcher 灰度流量路由异常](/voip/opensips/故障排查/dispatcher-gray-traffic-routing/)
- [fs 返回NO_ROUTE_DESTINATION-转接B设备号不存在](/voip/opensips/故障排查/fs-返回NO-ROUTE-DESTINATION-转接B设备号不存在/)
- [外呼480-Temporarily-Unavailable](/voip/opensips/故障排查/外呼480-Temporarily-Unavailable/)
- [配置文件语法错误-set_advertised_port参数为空](/voip/opensips/故障排查/配置文件语法错误-set-advertised-port参数为空/)
- [数据库表功能说明](/voip/opensips/架构参考/数据库表功能说明/)
- [OpenSIPS 故障排查：402 No Trunk Group](/voip/opensips/402-no-trunk-group/)

<!-- cell -->
**RTPEngine**

媒体转发、超时挂断与 rtpcommand 排查。

- [edge侧无上行RTP流-MEDIA_TIMEOUT604挂断](/voip/rtpengine/故障排查/edge侧无上行RTP流-MEDIA-TIMEOUT604挂断/)
- [subscribe-answer空指针崩溃-进程重启指令超时](/voip/rtpengine/故障排查/subscribe-answer空指针崩溃-进程重启指令超时/)
- [WebRTC通话15分钟后单通-RTPEngine转码SRTP序列号回绕ROC异常排查](/voip/rtpengine/故障排查/WebRTC通话15分钟后单通-RTPEngine转码SRTP序列号回绕ROC异常排查/)
- [RTPengine端口耗尽Ran-out-of-ports-OpenSIPS超时漏删与端口冲突排查](/voip/rtpengine/故障排查/RTPengine端口耗尽Ran-out-of-ports-OpenSIPS超时漏删与端口冲突排查/)

<!-- cell -->
**软交换培训与实战**

软交换三层架构、SIP/SDP 抓包与防火墙单通案例实战。

- [软交换培训第一课：SIP 核心概念与软交换架构](/voip/01-软交换培训第一课-SIP核心概念与软交换架构/)
- [软交换架构与SIP信令及SDP媒体流排查实战（002）](/voip/002-软交换架构与SIP信令及SDP媒体流排查实战/)
- [防火墙拦截案例分析：扩容 RTPEngine 导致单通排查实战](/voip/防火墙拦截案例分析/)

<!-- cell -->
**JSBC 项目**

SBC 部署、监控接入与 core/edge 故障案例。

- [504 Outbound Forbidden（被禁呼）](/voip/project/jsbc/504-Outbound-Forbidden（被禁呼）/)
- [jsbc 新增监控](/voip/project/jsbc/jsbc-新增监控/)
- [jsbc 部署](/voip/project/jsbc/jsbc-部署/)
- [rtpcommand查询-咨询转接未推流ASR](/voip/project/jsbc/故障排查/rtpcommand查询-咨询转接未推流ASR/)
- [模拟呼入无userData排查](/voip/project/jsbc/故障排查/模拟呼入无userData排查/)
- [opensips.cfg 配置文件查看](/voip/project/知识小结/opensips-cfg-配置文件查看/)

<!-- cell -->
**工具**

sngrep、SIPp、SoX、Nginx 等辅助工具笔记。

- [Docker 镜像离线导入导出](/voip/Docker镜像离线导入导出/)
- [Linux nginx 安装](/voip/工具类/Linux-nginx-安装/)
- [sipp-SIP压力测试工具](/voip/工具类/sipp-SIP压力测试工具/)
- [sngrep-可视化抓包工具](/voip/工具类/sngrep-可视化抓包工具/)
- [sox-音频处理工具](/voip/工具类/sox-音频处理工具/)
- [tcpdump-命令详解](/voip/工具类/tcpdump-命令详解/)

{% endgrid %}

{% toc wiki:VoIP 通信技术 display:mobile %}
