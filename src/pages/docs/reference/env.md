---
layout: ../../../layouts/DocsLayout.astro
description: "本地 Bash 安装器通过环境变量设置镜像版本、实例名称前缀、工作空间路径和服务端口。已有实例的实际配置可通过安装环境文件和容器运行信息核对。"
---

本地 Bash 安装器通过环境变量设置镜像版本、实例名称前缀、工作空间路径和服务端口。已有实例的实际配置可通过安装环境文件和容器运行信息核对。

## 版本与实例

- `AGENTTEAMS_VERSION` 选择镜像版本。
- `AGENTTEAMS_RESOURCE_PREFIX` 区分同机实例，端口和数据目录也要分别配置。
- `AGENTTEAMS_ENV_FILE` 指定安装配置文件。
- `AGENTTEAMS_WORKSPACE_DIR` 指定 Manager 工作空间。

## 服务与端口

- `AGENTTEAMS_PORT_GATEWAY` 默认 18080。
- `AGENTTEAMS_PORT_DASHBOARD` 默认 13000。
- `AGENTTEAMS_PORT_ELEMENT_WEB` 默认 18088。
- `AGENTTEAMS_MANAGER_RUNTIME` 和 `AGENTTEAMS_DEFAULT_WORKER_RUNTIME` 分别选择 Manager 和新 Worker 的默认运行时。

## 只查看需要核对的配置

例如升级前需要确认实例前缀和端口。使用实际配置文件路径，只选取需要的字段，避免把包含凭据的完整配置贴进排障记录。

```bash
grep -E '^AGENTTEAMS_(RESOURCE_PREFIX|PORT_DASHBOARD|PORT_GATEWAY|MANAGER_RUNTIME)=' ~/agentteams-manager.env
docker ps --format '{{.Names}} {{.Image}} {{.Ports}}'
```

前者显示文件里显式保存的值，后者显示运行中的端口和镜像。字段缺失时再查看该版本的安装器默认值。两边不一致时，确认容器启动时间、使用的配置文件和实际实例，再决定是否需要重新应用配置。
