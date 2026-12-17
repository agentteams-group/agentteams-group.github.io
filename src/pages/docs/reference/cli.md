---
layout: ../../../layouts/DocsLayout.astro
description: "agt 是 AgentTeams 的命令行工具，通过 Controller API 管理资源和查询运行状态。以下只读示例适用于已配置 Controller 地址和访问凭据的环境。"
---

`agt` 是 AgentTeams 的命令行工具，通过 Controller API 管理资源和查询运行状态。以下只读示例适用于已配置 Controller 地址和访问凭据的环境。

## 资源与项目

```bash
agt get workers
agt get worker writer
agt get teams
agt get projects
```

先列出资源，再用实际名称查询详情。本机使用默认 Manager 容器时可执行 `docker exec agentteams-manager agt get workers`。

## 帮助与诊断

```bash
agt --help
agt task --help
agt monitoring --search writer -o json
agt logs worker writer --since 15m --tail 100
```

环境变量包括 `AGENTTEAMS_CONTROLLER_URL` 和 `AGENTTEAMS_AUTH_TOKEN_FILE`。具体命令取决于镜像里的 CLI 版本和当前身份。

## 在本地找一位没有回应的辩手

默认容器部署下，先列出成员，再用列表里的实际名称替换示例中的 `debate-cup-con`。以下命令在 Docker 主机上执行。

```bash
docker exec agentteams-manager agt get workers
docker exec agentteams-manager agt get worker debate-cup-con
docker exec agentteams-manager agt logs worker debate-cup-con --since 15m --tail 100
```

成员列表找不到名称时，先检查当前实例和部署进度。能查到成员、日志里却没有这次发言时，记录消息时间，查看任务是否已指派，核对取日志的时间窗口。容器名有自定义前缀时，从 `docker ps` 复制实际名称。
