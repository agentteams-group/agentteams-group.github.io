---
layout: ../../../layouts/DocsLayout.astro
description: "AgentTeams 的链路追踪包含采集和查询两个环节。OpenTelemetry Collector 将调用记录导出到 Langfuse，Dashboard 通过项目查询接口展示追踪结果。"
---

AgentTeams 的链路追踪包含采集和查询两个环节。OpenTelemetry Collector 将调用记录导出到 Langfuse，Dashboard 通过项目查询接口展示追踪结果。

## 配置采集和查询

管理员打开 Tracing 的可观测配置，填写 OTLP/HTTP 采集地址和 Langfuse 项目查询信息。确认是否需要采集输入输出正文，测试并保存。更换查询后端时也要核对 Collector 的导出目标。

## 用真实请求验证

在空闲时将配置应用到已有的受支持成员，等待重建完成。发送带有独特文字的短消息，记录时间，按成员和时间查询 Trace。若为空，依次检查成员环境、Collector 出口和项目查询权限。

## 哪一段没有数据

| 观察点 | 能看到什么 | 看不到时先查 |
| --- | --- | --- |
| 成员 | 测试请求被执行 | 成员状态、配置是否应用、运行时支持 |
| Collector | 对应时间窗口有接收和导出 | 采集地址、网络、协议和导出错误 |
| 查询后端 | 目标项目里能找到本次 Trace | 项目标识、时间范围、查询权限 |
| Dashboard | 同一成员的记录可展开 | 当前工作区、筛选条件和查询连接 |

只想比较耗时时，先用不含敏感信息的样例验证元数据。需要记录输入输出之前，明确谁能查询、保存多久以及如何处理私人内容。参阅[如何读一次 Trace](/docs/guide/observability/tracing/)。
