---
layout: ../../../layouts/DocsLayout.astro
description: "AgentTeams 的核心服务、Web 控制台、原生客户端和官网分别在独立的代码仓库中维护。部分 Agent 运行时以 Git 子模块的形式接入主仓库。"
---

AgentTeams 的核心服务、Web 控制台、原生客户端和官网分别在独立的代码仓库中维护。部分 Agent 运行时以 Git 子模块的形式接入主仓库。

## 功能模块与对应仓库

| 功能模块 | 代码仓库与源码目录 | 验证方法 |
| --- | --- | --- |
| 任务调度、成员生命周期、权限、内置角色 | [AgentTeams](https://github.com/agentscope-ai/AgentTeams) 的 `agentteams-controller/`、`manager/agent/` 和 `helm/agentteams/` | 对照任务详情和 Controller 返回值 |
| 浏览器中的看板、会话、设置和插件 | [agentteams-dashboard](https://github.com/agentteams-group/agentteams-dashboard) 的 `src/components/dashboard/sections/` | 在开发服务器上刷新后复测 |
| iOS、macOS、Android | [agentteams-app-client](https://github.com/agentteams-group/agentteams-app-client) 的 `ios/`、`macos/`、`android/` | 在对应设备或模拟器上验证 |
| 官网、双语文档、安装入口 | [agentteams-group.github.io](https://github.com/agentteams-group/agentteams-group.github.io) 的 `src/pages/`、`public/` 和 `scripts/` | 点击中英文链接并做静态构建 |

例如，用户反馈“我已经提交报告，手机上却还显示进行中”。先记下任务 ID 和提交时间。核对 Web，刷新手机后再比较。若 Web 是待验收、手机刷新后才变，优先查移动端状态同步；若所有端都没出现提交，先查执行成员有没有提交成功。

## 运行时与扩展

同一条指令只在一种运行时里失败时，先查对应 Harness。Core 的 [子模块清单](https://github.com/agentscope-ai/AgentTeams/blob/main/.gitmodules)记录了以下源码的固定版本。

| Core 目录 | 独立仓库 |
| --- | --- |
| `worker/` | [OpenClaw](https://github.com/agentteams-group/agentteams-harness-openclaw) |
| `qwenpaw/` | [QwenPaw](https://github.com/agentteams-group/agentteams-harness-qwenpaw) |
| `hermes/` | [Hermes](https://github.com/agentteams-group/agentteams-harness-hermes) |
| `deepseek-harness/` | [DeepSeek Harness](https://github.com/agentteams-group/agentteams-harness-deepseek) |
| `openhuman/` | [OpenHuman](https://github.com/agentteams-group/agentteams-harness-openhuman) |

其他独立适配仓库包括 [Codex](https://github.com/agentteams-group/agentteams-harness-codex)、[Claude Code](https://github.com/agentteams-group/agentteams-harness-claudecode)、[Qoder](https://github.com/agentteams-group/agentteams-harness-qoder)、[OpenCode](https://github.com/agentteams-group/agentteams-harness-opencode) 和 [Pi](https://github.com/agentteams-group/agentteams-harness-pi)。具体版本支持的角色和功能请查[运行时对比](/docs/harness/compare/)。

## 其他项目怎么找

- 聊天服务端的事件存储和同步见 [tuwunel-agentteams](https://github.com/agentteams-group/tuwunel-agentteams)。消息气泡或时间格式通常先查客户端。
- 查看共享技能和扩展资源请访问 [agentteams-resources](https://github.com/agentteams-group/agentteams-resources)，QwenPaw 工作台插件见 [agentteams-qwenpaw-workbench](https://github.com/agentteams-group/agentteams-qwenpaw-workbench)。
- 鸿蒙相关工作见 [AgentTeamsHarmony](https://github.com/agentteams-group/AgentTeamsHarmony)。可下载安装的客户端以[官网列表](/docs/deploy/clients/#apps)为准。

选好仓库后，按[本地运行指南](/docs/contribute/local/)先复现原行为，再改代码。
