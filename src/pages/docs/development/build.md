---
layout: ../../../layouts/DocsLayout.astro
description: "Core 的构建流程支持单独生成 Controller 镜像，也可构建并启动完整的本地测试环境。本文介绍两种构建方式及运行镜像的验证方法。"
---

Core 的构建流程支持单独生成 Controller 镜像，也可构建并启动完整的本地测试环境。本文介绍两种构建方式及运行镜像的验证方法。

## 拉取和构建

准备 Git、Make、Docker 和与 go.mod 匹配的 Go 工具链。

```bash
git clone --recurse-submodules https://github.com/agentscope-ai/AgentTeams.git
cd AgentTeams
make help
make build-agentteams-controller VERSION=local-dev
```

## 验证与贡献

进入 `agentteams-controller` 执行 `go test ./...`。用隔离实例指定本地镜像，核对实际镜像 ID，再验证修改涉及的操作。提交 PR 时写明复现方法、变更范围、测试命令和未覆盖项。[开发指南](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/zh-cn/usage/development.md)

## 用本地代码启动一套测试环境

只验证命令行时，按[本地开发](/docs/contribute/local/)运行 `agt` 即可。要观察 Controller 如何创建成员，在独立测试机上从仓库根目录运行下面的命令。先确认容器列表里没有需要保留的实例，并准备好测试用模型配置。

```bash
docker ps -a
make install-embedded VERSION=local-dev
make wait-ready-embedded
```

该目标会构建本地嵌入式镜像、Manager 和多种 Worker，再调用官网安装脚本进行非交互安装。它会下载依赖，且把本次环境的 Matrix 加密选项设置为关闭。仅在隔离的开发环境使用。

## 确认运行的是刚构建的代码

```bash
docker image inspect agentteams/agentteams-embedded:local-dev --format '{{.Id}}'
docker inspect agentteams-controller --format '{{.Image}}'
```

默认容器名下，两行应输出同一个镜像 ID。如果不同，核对当前 Docker 上下文、安装日志和镜像标签。单独构建 Controller 镜像不会替换已启动的嵌入式容器。对照成功后，登录安装器输出的地址，创建一个测试成员，核对状态与日志。

## 修改了 OpenClaw 基础镜像

同时指定本地镜像名和版本。单独设置版本时仍会从默认远程仓库取基础镜像。

```bash
make build-openclaw-base VERSION=local-dev
make build-manager build-worker VERSION=local-dev \
  OPENCLAW_BASE_IMAGE=agentteams/openclaw-base \
  OPENCLAW_BASE_VERSION=local-dev
```

> `make test-quick` 默认会走卸载和重装流程。在有现存工作区的机器上，先选择前面的 Go 测试，完整集成测试放到独立环境。
