---
title: "RTPProxy 找不到会话，SDP 端口未更新"
date: '2026-12-07 11:00:00'
updated: '2026-12-07 11:00:00'
permalink: voip/troubleshooting/media/rtpproxy-session-not-found/
description: "RTPProxy 找不到会话，SDP 端口未更新的现象、检查路径与验证方法。"
collection: {profile: wiki, id: voip}
categories:
  - VoIP
  - RTP、SDP 与音频
tags:
  - 软交换排错
  - RTP
---

```text
ERROR:rtpproxy:force_rtp_proxy_body: incorrect port 0 in reply from rtp proxy
lookup request failed: session CALL-ID, tags FROM-TAG/TO-TAG not found
```

原例在核对 Call-ID、tag 一致后，仍仅由一个客户端版本触发。升级该客户端后恢复。排查时同时检查 offer 创建、answer 查询和 delete/timeout 的先后顺序，以及 B2BUA 两侧的标识是否配对。

参考：[RFC 3550 · RTP](https://www.rfc-editor.org/rfc/rfc3550)。

[返回 RTP、SDP 与音频](/voip/troubleshooting/media/)
