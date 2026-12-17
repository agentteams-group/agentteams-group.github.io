---
layout: ../../../layouts/DocsLayout.astro
description: "Controller 提供项目、工作流、任务节点和待办事项的查询接口。下列路径相对于 Controller 服务地址，调用时需使用已授权的身份并保留部署配置中的网关前缀。"
---

Controller 提供项目、工作流、任务节点和待办事项的查询接口。下列路径相对于 Controller 服务地址，调用时需使用已授权的身份并保留部署配置中的网关前缀。

## 从项目查到执行

1. `GET /api/v1/projects` 列出可见项目，可用 `team` 限定范围。
2. `GET /api/v1/projects/{id}/workflow` 读取工作流状态和依赖。
3. `GET /api/v1/projects/{id}/tasks/{taskId}` 查询节点详情。
4. `GET /api/v1/projects/{id}/attention` 查询待处理事项。

## 处理异常

用响应中的实际项目和任务标识替换占位符。遇到空列表先检查当前团队和项目类型，403 检查身份，404 核对路径和版本。[请求与返回示例](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/zh-cn/usage/project-workflow-api.md)

## 查询一场辩论为什么没有继续

从列表确认小队和主任务，复制返回的项目标识。下面展示请求顺序。`{id}` 和 `{taskId}` 要替换成服务实际返回的标识，节点标题仅用于展示。

```http
GET /api/v1/projects?team=debate-cup
GET /api/v1/projects/{id}/workflow?team=debate-cup
GET /api/v1/projects/{id}/tasks/{taskId}?team=debate-cup
GET /api/v1/projects/{id}/attention?team=debate-cup
```

工作流用于定位第一个未完成节点，节点详情解释指派和当前执行情况，最后查询待办判断是否正在等人。若项目标识在多个团队重复，始终带上原团队。记录请求时间和返回状态，将结果与同一账号下的[看板](/docs/guide/workbench/tasks/)对照。
