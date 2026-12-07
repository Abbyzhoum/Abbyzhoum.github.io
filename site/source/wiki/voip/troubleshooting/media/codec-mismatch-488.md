---
title: "SIP 488：分别检查 A-leg 与 B-leg 的编解码"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/codec-mismatch-488/
description: "SIP 488：分别检查 A-leg 与 B-leg 的编解码的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

- **FreeSWITCH 返回 488**：比较软电话的 SDP offer 与对应 profile 支持的编解码。
- **中继返回 488**：A-leg 可能已成立，继续看 B-leg 上 FreeSWITCH 实际宣告的 codec、顺序、SDP 安全模式和中继要求。

修改后以两腿应答中的 SDP 和实际 RTP payload type 为准。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
