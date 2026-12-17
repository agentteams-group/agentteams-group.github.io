---
layout: ../../../layouts/DocsLayout.astro
description: "AgentTeams 在 Windows 上通过 Docker Desktop 的 Linux 容器模式运行。安装脚本使用 PowerShell，推荐使用 PowerShell 7。"
---

AgentTeams 在 Windows 上通过 Docker Desktop 的 Linux 容器模式运行。安装脚本使用 PowerShell，推荐使用 PowerShell 7。

## 准备 Docker Desktop

启动 Docker Desktop，在 PowerShell 执行 `docker info --format '{{.OSType}}'`。应输出 `linux`。如果连接失败，等待引擎启动，检查 WSL 2 后端。

## 安装与登录

在自己的用户目录打开 PowerShell，执行以下命令。需要逐项配置时先下载脚本，再执行 `.\install.ps1 -Manual`。

```powershell
iwr -UseBasicParsing https://agentteams.cloud/install.ps1 | iex
```

保存终端显示的账号、密码和地址。浏览器未自动打开时手动访问该地址。用 `docker ps -a` 检查退出的容器，再看[安装排障](/docs/faq/setup/)。

## 浏览器打不开时检查端口

用安装器打印的实际端口替换下面的示例。

```powershell
docker context show
docker ps -a
Test-NetConnection -ComputerName 127.0.0.1 -Port 13000
```

- `TcpTestSucceeded` 为 `False` 时，先查看容器状态和端口映射。Docker Desktop 重启后需要等引擎和服务都启动。
- 端口可达但登录失败时，核对浏览器入口、管理员账号和安装时所用实例。端口测试只验证连接。

之前在 WSL 中装过时，先比较两个终端的容器列表和配置目录。两个终端可能使用同一个引擎，却读取不同的用户目录。升级时回到原部署环境操作。
