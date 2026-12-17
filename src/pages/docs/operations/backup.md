---
layout: ../../../layouts/DocsLayout.astro
description: "AgentTeams 的备份范围包括部署配置、Agent 工作空间和持久化数据。使用外部 Matrix 或对象存储的部署还需要独立备份对应服务的数据。"
---

AgentTeams 的备份范围包括部署配置、Agent 工作空间和持久化数据。使用外部 Matrix 或对象存储的部署还需要独立备份对应服务的数据。

## 盘点本地数据

默认配置在 `~/agentteams-manager.env`，工作空间在 `~/agentteams-manager`。用 `docker volume inspect agentteams-data agentteams-dashboard-data` 核实卷。自定义前缀时以实际容器挂载为准。

## 制作与验证备份

停止写入后，对卷和工作目录制作一致性快照，单独保存外部 Matrix 数据与对象存储。加密保管含凭据的配置。在隔离环境恢复同版本服务，验证登录、历史消息和抽样文件。确认无误后再切换访问入口。

安装器的升级副本只覆盖配置。Controller 的 kine 冷备和回退步骤见[升级工具说明](https://github.com/agentscope-ai/AgentTeams/blob/main/install/README.md)。

## 用一条任务记录演练恢复

备份前选一条已完成的测试任务，记下主任务标识、一次验收时间、历史房间里的一段文本和一个非敏感附件的校验值。恢复环境先隔离对外发送和定时任务，防止同一提醒发出两次。

| 恢复后检查 | 发现差异时优先核对 |
| --- | --- |
| 能登录，历史消息缺失 | 实际连接的 Matrix 实例和备份时间点 |
| 任务存在，附件无法读取 | 对象存储位置、访问身份和文件版本 |
| 文件完整，任务状态较旧 | 元数据和文件快照是否来自同一写入窗口 |

记录实际恢复耗时和最近可恢复的提交时间。它们能帮助你决定下次什么时候备份，以及升级要留多少时间。
