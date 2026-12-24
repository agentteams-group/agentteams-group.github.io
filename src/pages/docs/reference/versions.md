---
layout: ../../../layouts/DocsLayout.astro
description: "Core、Dashboard、原生客户端及运行时镜像分别发布版本。功能可用性取决于工作区内各组件的版本组合和当前账号的权限。"
---

Core、Dashboard、原生客户端及运行时镜像分别发布版本。功能可用性取决于工作区内各组件的版本组合和当前账号的权限。

## 客户端与服务端

[iOS、Android 和 macOS 客户端 v0.0.2](/docs/deploy/clients/#apps) 是配套 **AgentTeams 1.3.1** 的预发布版。安装客户端不会升级服务端。已有工作区请先向管理员确认服务端版本。Web 端使用工作区部署的 Dashboard。

[watchOS 和 Wear OS 0.0.1 预览版](/docs/deploy/clients/#watches) 配套 AgentTeams 1.3.1，需在手表上单独安装和登录。

## 核对实际版本

查看[安装入口](/docs/quickstart/)标注的稳定版和[独立控制台](/docs/deploy/dashboard/)版本。用 `docker ps --format '{{.Names}} {{.Image}}'` 对照运行中的镜像。Kubernetes 使用 `helm list -n agentteams-system` 并检查实际 Pod 镜像。

## 找不到入口时

旧版 Tracing 可能位于工作台。群聊介入、节点返工、扫码填址和安全输入都依赖多项组件支持。先检查版本和权限，再根据[Core 发布记录](https://github.com/agentscope-ai/AgentTeams/releases)与[Dashboard 发布记录](https://github.com/agentteams-group/agentteams-dashboard/releases)核对功能。

## 提交问题时需要哪个版本

| 问题 | 一起记录 |
| --- | --- |
| App 找不到扫码入口 | 操作系统、客户端版本和工作区部署版本 |
| 能登录，只有开发小队模板 | Dashboard 和 Core 版本、账号角色、模板目录是否可达 |
| 同一任务在两个成员上行为不同 | 各自的运行时镜像、模型和分发的技能版本 |
| 更新脚本后界面没有变化 | 安装脚本选择的版本、实际容器镜像和当前访问地址 |

复现时先固定同一账号和工作区。若 Web 端与客户端结果不同，给出同一个任务的两端表现和刷新时间。
