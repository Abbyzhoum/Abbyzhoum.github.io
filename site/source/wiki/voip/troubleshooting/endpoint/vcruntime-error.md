---
title: "软电话启动报 0xc000007b 或缺少 VCRUNTIME140.dll"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/endpoint/vcruntime-error/
description: "确认应用是 x86 还是 x64，并检查与对应架构匹配的 Visual C++ 运行库是否完整。优先使用微软官方发行的运行库安装或修复，再复测启动。若仍报 0xc000007b，继续核对其他模块及 DLL 的架构。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - 软电话与 WebRTC 终端
tags:
  - 软交换排错
  - 软电话
---

确认应用是 x86 还是 x64，并检查与对应架构匹配的 Visual C++ 运行库是否完整。优先使用微软官方发行的运行库安装或修复，再复测启动。若仍报 0xc000007b，继续核对其他模块及 DLL 的架构。

参考：[Microsoft Visual C++ Redistributable 官方下载](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist)。

[返回 软电话与 WebRTC 终端](/voip/troubleshooting/endpoint/)
