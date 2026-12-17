---
layout: ../../../layouts/DocsLayout.astro
description: "运行时配置决定 Agent 使用的执行环境。部署级默认值适用于未指定运行时的新成员，已有成员的迁移还涉及镜像、工作空间和会话状态。"
---

运行时配置决定 Agent 使用的执行环境。部署级默认值适用于未指定运行时的新成员，已有成员的迁移还涉及镜像、工作空间和会话状态。

## 指定运行时

在「成员与团队 → Agent」查看现有成员。声明式部署使用 Worker 的 `spec.runtime`。Helm 中 `manager.runtime` 控制 Manager，`worker.defaultRuntime` 为没有指定运行时的新 Worker 提供默认值。

| 界面名称 | 配置值 | 配置要点 |
| --- | --- | --- |
| QwenPaw | `qwenpaw` | 核对旧 CoPaw 实例的镜像和迁移要求 |
| Hermes | `hermes` | 检查 Matrix 会话和已分发技能 |
| Codex | `codex` | 核对模型协议及对应角色的镜像版本 |
| Claude Code | `claudecode` | 按实验指南显式构建并指定镜像 |
| DeepSeek Harness | `deepseek-harness` | 核对模型服务和房间加密方式 |
| OpenHuman | `openhuman` | 按目标版本确认角色支持 |
| OpenClaw | `openclaw` | 兼容已有配置，检查容器内存和启动日志 |

## 迁移现有成员

先保留工作空间、技能和未完成任务记录。用目标镜像创建测试成员，分别检查私聊、群聊和历史上下文。运行时可能使用不同的历史游标，切换前让现有任务结束，检查是否出现旧消息重放。

[Codex 配置](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/integrations/codex.md) · [Claude Code 实验指南](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/integrations/claude-code.md)

## 新成员和已有成员如何分别验证

先创建一位使用新配置的测试成员，检查实际镜像、第一条私聊和一次文件读取。再找到迁移前的已有成员，核对它原有的工作空间、未完成任务和最近一次对话是否保留。修改默认运行时后，不要仅凭新成员的结果判断旧成员已经迁移。

切换后第一次对话可以要求成员只复述当前任务，先不操作外部服务。确认没有重复处理历史指令后，再恢复新的工作。
