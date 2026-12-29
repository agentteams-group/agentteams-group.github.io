---
layout: ../../../layouts/DocsLayout.astro
description: "AgentTeams 通过 Helm Chart 部署到独立的 Kubernetes 命名空间。安装环境需具备 Kubernetes 1.24 或更高版本、Helm 3.7 或更高版本、默认 StorageClass 和创建 CRD 的权限。"
---

AgentTeams 通过 Helm Chart 部署到独立的 Kubernetes 命名空间。安装环境需具备 Kubernetes 1.24 或更高版本、Helm 3.7 或更高版本、默认 StorageClass 和创建 CRD 的权限。

## 准备配置

确认 `kubectl config current-context` 和 `kubectl get storageclass`。将下面的示例保存到仅管理员可读的 agentteams-values.yaml，并替换模型和密钥。示例使用临时端口转发。

```yaml
credentials:
  llmProvider: openai-compat
  llmApiKey: "<API_KEY>"
  defaultModel: "<MODEL_ID>"
gateway:
  publicURL: http://localhost:18080
```

兼容服务还需设置 `credentials.llmBaseUrl`。保持密钥文件在版本库之外。首次安装时管理员密码可由 Chart 生成。

## 安装并验证

```bash
helm repo add agentteams https://agentteams.cloud/helm-charts
helm repo update agentteams
helm install agentteams agentteams/agentteams -n agentteams-system \
  --create-namespace -f agentteams-values.yaml --wait --timeout 15m
kubectl get pods,pvc -n agentteams-system
kubectl port-forward -n agentteams-system svc/higress-gateway 18080:80
```

保持端口转发运行，在另一终端访问 `curl http://localhost:18080/_matrix/client/versions`。确认返回版本信息，再检查 Manager 是否就绪、消息能否收发。

## 长期访问

临时转发随终端关闭而结束。按[网络指南](/docs/deploy/network/#kubernetes)配置域名、证书和 Dashboard 上游。已有实例请看[升级流程](/docs/operations/upgrade/)。

## 等待超时时先看哪一层

```bash
kubectl config current-context
helm status agentteams -n agentteams-system
kubectl get events -n agentteams-system --sort-by=.metadata.creationTimestamp
```

- **PVC Pending**。对照存储类、访问模式和事件，确认有可用存储供给。
- **Pod Pending**。查看调度事件，核对可分配资源、节点选择条件以及依赖的卷。
- **ImagePullBackOff**。记录完整镜像名和拉取错误，核对仓库可达性和拉取凭据。
- **服务已就绪，仍无法登录**。先在转发端口测试 Matrix，再比较域名入口的返回，检查证书、路由和实际目标服务。

发生超时后先查看原 Release 状态再决定下一步，避免在另一个命名空间重复安装。
