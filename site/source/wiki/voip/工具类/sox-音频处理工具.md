---
title: sox-音频处理工具
date: '2026-03-31 14:23:05'
permalink: voip/工具类/sox-音频处理工具/
categories:
  - VoIP
  - 工具
tags:
  - SoX
updated: '2026-03-31 14:23:05'
collection: {profile: wiki, id: voip}
---

## 简介

SoX (Sound eXchange) 是一款跨平台的音频处理工具，支持多种音频格式的转换、播放、录制和处理。

## 安装

```bash
# CentOS/RHEL
yum install sox

# Ubuntu/Debian
apt-get install sox

# macOS
brew install sox
```

## 基本用法

```bash
# 基本格式转换
sox input.wav output.wav

# 查看音频文件信息
soxi input.wav
# 或
sox --i input.wav
```

## 常用参数

### 格式选项

| 参数 | 说明 | 示例 |
|-----|------|------|
| `-t` | 文件类型 | `-t wav` |
| `-e` | 编码类型 | `-e u-law`, `-e a-law` |
| `-c` | 通道数 (1=单声道, 2=立体声) | `-c 1`, `-c 2` |
| `-r` | 采样率 | `-r 8000`, `-r 44100` |
| `-b` | 采样位数 | `-b 16` |
| `-v` | 音量调节因子 | `-v 0.5` |

### 全局选项

| 参数 | 说明 |
|-----|------|
| `-n, --null` | 使用空文件处理（用于合成） |
| `-p, --sox-pipe` | 输出到管道 |
| `--buffer BYTES` | 设置处理缓冲区大小（默认 8192） |
| `--clobber` | 覆盖输出文件不提示（默认） |
| `--no-clobber` | 覆盖输出文件前提示 |
| `-h, --help` | 显示帮助信息 |
| `--help-effect NAME` | 显示效果使用说明 |
| `--help-format NAME` | 显示格式信息 |
| `-q, --no-show-progress` | 静默模式 |
| `-S, --show-progress` | 显示处理进度 |
| `--version` | 显示版本号 |

### 编码类型

| 编码 | 说明 |
|-----|------|
| `signed-integer` | 有符号整数 |
| `unsigned-integer` | 无符号整数 |
| `floating-point` | 浮点数 |
| `mu-law` | μ-law 压缩 |
| `a-law` | A-law 压缩 |
| `ima-adpcm` | IMA ADPCM |
| `ms-adpcm` | MS ADPCM |
| `gsm-full-rate` | GSM 全速率 |

## 使用示例

### 1. 格式转换

```bash
# WAV 转 μ-law
sox input.wav -r 8000 -c 1 -e u-law output.wav

# WAV 转 A-law
sox input.wav -r 8000 -c 1 -e a-law output.wav

# 转换为 MP3
sox input.wav output.mp3
```

### 2. 采样率转换

```bash
# 转换为 8000Hz（电话音质）
sox input.wav -r 8000 output.wav

# 转换为 16000Hz
sox input.wav -r 16000 output.wav

# 转换为 44100Hz（CD 音质）
sox input.wav -r 44100 output.wav
```

### 3. 通道转换

```bash
# 立体声转单声道
sox stereo.wav -c 1 mono.wav

# 单声道转立体声
sox mono.wav -c 2 stereo.wav
```

### 4. 音量调节

```bash
# 音量减半
sox input.wav -v 0.5 output.wav

# 音量翻倍
sox input.wav -v 2.0 output.wav

# 音量增加 6dB
sox input.wav -v 1.41 output.wav
```

### 5. 截取音频片段

```bash
# 截取前 10 秒
sox input.wav output.wav trim 0 10

# 截取第 5 秒到第 15 秒
sox input.wav output.wav trim 5 10

# 从第 10 秒开始，截取 30 秒
sox input.wav output.wav trim 10 30
```

### 6. 音频拼接

```bash
# 拼接多个音频文件
sox part1.wav part2.wav part3.wav combined.wav

# 按顺序拼接
sox --combine sequence *.wav output.wav
```

### 7. 音频混合

```bash
# 混合两个音频文件
sox -m input1.wav input2.wav output.wav

# 等功率混合
sox --combine mix-power input1.wav input2.wav output.wav
```

### 8. 降噪处理

```bash
# 降噪（需要先分析噪声样本）
sox noisy.wav noise.wav output.wav noisered
```

### 9. 静音处理

```bash
# 在开头添加 1 秒静音
sox input.wav output.wav pad 1 0

# 在结尾添加 2 秒静音
sox input.wav output.wav pad 0 2

# 开头和结尾各添加 1 秒静音
sox input.wav output.wav pad 1 1
```


## 实际案例

### 案例 1：转换为电话音质

```bash
# 将录音转换为 8000Hz 单声道 μ-law 格式
sox original.wav -r 8000 -c 1 -e u-law telephone.wav
```

### 案例 2：批量转换

```bash
# 批量转换目录下所有 WAV 文件
for file in *.wav; do
    sox "$file" -r 8000 -c 1 -e u-law "converted/$file"
done
```

### 案例 3：调整录音音量

```bash
# 录音文件音量太小，放大 3 倍
sox quiet.wav -v 3.0 loud.wav

# 录音文件音量太大，减小到 70%
sox loud.wav -v 0.7 normal.wav
```

### 案例 4：拼接多个录音

```bash
# 按顺序拼接多个录音文件
sox part1.wav part2.wav part3.wav complete.wav
```

### 案例 5：提取通话片段

```bash
# 提取通话前 30 秒
sox recording.wav first30s.wav trim 0 30

# 提取通话最后 1 分钟
sox recording.wav last1m.wav reverse trim 0 60 reverse
```

## 查看音频信息

```bash
# 查看详细音频信息
soxi test.wav

# 或使用 sox 查看
sox --i test.wav

# 输出示例：
# Input File     : 'test.wav'
# Channels       : 1
# Sample Rate    : 8000
# Precision      : 16-bit
# Duration       : 00:00:05.00
# File Size      : 80.0k
# Bit Rate       : 128k
# Sample Encoding: 16-bit Signed Integer PCM
```

## 完整参数帮助

### 全局选项 (gopts)

```
--buffer BYTES           设置所有处理缓冲区大小（默认 8192）
--clobber                不提示覆盖输出文件（默认）
--combine concatenate    拼接所有输入文件（sox 默认）
--combine sequence       按顺序处理所有输入文件（play 默认）
-D, --no-dither          不自动抖动
--effects-file FILENAME  包含效果和选项的文件
-G, --guard              使用临时文件防止削波
-h, --help               显示版本号和使用信息
--help-effect NAME       显示效果 NAME 的用法
--help-format NAME       显示格式 NAME 的信息
--i, --info              表现为 soxi(1) 模式
--input-buffer BYTES     覆盖输入缓冲区大小
--no-clobber             覆盖输出文件前提示
-m, --combine mix        混合多个输入文件（而非拼接）
--combine mix-power      等功率混合（而非拼接）
-M, --combine merge      合并多个输入文件（而非拼接）
--multi-threaded         启用并行效果通道处理
--norm                   防削波 & 标准化
-q, --no-show-progress   静默模式运行
-R                       使用默认随机数
-S, --show-progress      显示处理进度
--single-threaded        禁用并行效果通道处理
--temp DIRECTORY         指定临时文件目录
-T, --combine multiply   相乘所有输入文件的对应通道样本
--version                显示 SoX 版本号
-V[LEVEL]                设置详细级别（1-6）
```

### 格式选项 (fopts)

```
-v|--volume FACTOR       输入文件音量调节因子（实数）
--ignore-length          忽略头部给定的输入文件长度
-t|--type FILETYPE       音频文件类型
-e|--encoding ENCODING   设置编码
-b|--bits BITS           编码采样大小（位数）
-N|--reverse-nibbles     编码半字节顺序
-X|--reverse-bits        编码位顺序
--endian little|big|swap 编码字节顺序
-L/-B/-x                 字节顺序简写
-c|--channels CHANNELS   音频数据通道数
-r|--rate RATE           音频采样率
-C|--compression FACTOR  输出格式压缩因子
--add-comment TEXT       附加输出文件注释
--comment TEXT           指定输出文件注释
--comment-file FILENAME  包含注释文本的文件
--no-glob                不对文件名进行通配符匹配
```

## 参考资料

- [SoX 官方网站](http://sox.sourceforge.net/)
- [Sox GitHub](https://github.com/dsrp/sox)
- [SoX 文档](https://sox.sourceforge.net/sox.html)
