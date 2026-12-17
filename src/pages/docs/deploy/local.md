---
layout: ../../../layouts/DocsLayout.astro
description: "本指南介绍如何在 macOS 或 Linux 上使用安装脚本部署 AgentTeams，包括容器环境检查、版本选择和服务验证。主机需安装并启动 Docker 或 Podman。"
---

本指南介绍如何在 macOS 或 Linux 上使用安装脚本部署 AgentTeams，包括容器环境检查、版本选择和服务验证。主机需安装并启动 Docker 或 Podman。

## 检查环境

运行 `docker info` 或 `podman info`，确认可以读取服务端信息。给容器至少分配 4 GB 内存，并确认 Dashboard 和网关端口可用。

## 选择安装参数

默认流程见[快速开始](/docs/quickstart/)。指定版本时在 Bash 里运行下面的命令。需要交互式选择服务商、模型和运行时，可加入 `--manual`。

```bash
bash <(curl -fsSL https://agentteams.cloud/install.sh) -v 1.2.9
```

## 检查服务

查看 `docker ps` 的端口映射，登录安装器给出的 Dashboard 地址。在「助手」发消息测试模型。重新运行安装器时会检测现有部署，先确认配置文件指向预期实例。

## 确认容器和端口

```bash
docker context show
docker ps -a --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'
```

先确认当前上下文指向准备安装的 Docker 主机。端口输出中的 `13000->` 表示主机发布的是 13000。若分配了其他端口，浏览器要使用映射左侧的端口。只有容器内部端口且未映射时，先确认是否由统一入口转发。

## 从本机扩展到手机

先在本机登录，发送一条带时间的消息并刷新。再从手机访问部署主机的局域网地址，用同一账号找到刚才的会话。若手机看不到原消息，先核对工作区和身份，再排查[网络连接](/docs/deploy/network/)。无需在手机上重新安装服务端。
