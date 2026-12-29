---
layout: ../../../layouts/DocsLayout.astro
description: "Helm Chart 定义部署级默认值，Kubernetes 自定义资源描述单个 Manager、Worker 或团队的期望状态。集群中安装的 CRD 决定可用的字段及其类型。"
---

Helm Chart 定义部署级默认值，Kubernetes 自定义资源描述单个 Manager、Worker 或团队的期望状态。集群中安装的 CRD 决定可用的字段及其类型。

## 查看已安装的定义

```bash
kubectl api-resources --api-group=agentteams.io
kubectl explain worker.spec --api-version=agentteams.io/v1beta1
helm repo add agentteams https://agentteams.cloud/helm-charts
helm show values agentteams/agentteams
```

核对当前集群提供的字段，再参考[资源定义](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/zh-cn/usage/resource-management.md)准备 YAML。

## 字段归属

`manager.runtime` 和 `worker.defaultRuntime` 属于 Chart。Worker 的 `spec.runtime`、`spec.model`、`spec.skills` 描述单个 Agent。Team 通过 `spec.workerMembers` 引用已有成员，其中一位的角色为 `team_leader`。

## 定位某个成员的运行时

在目标命名空间按顺序检查安装版本、资源和运行中的镜像。自定义命名空间时替换示例值。

```bash
helm list -n agentteams-system
kubectl get workers.agentteams.io -n agentteams-system
kubectl get pods -n agentteams-system -o custom-columns='NAME:.metadata.name,IMAGES:.spec.containers[*].image'
```

如果新旧成员运行时不同，先看创建时有没有显式指定 `spec.runtime`，再对照安装默认值。Pod 使用的镜像仍是旧版时，继续查看资源状态和控制器事件，确认变更是否已经应用。
