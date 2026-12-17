---
layout: ../../../layouts/DocsLayout.astro
description: "本指南介绍本地容器和 Kubernetes 两种部署方式的升级流程。升级前需记录 Core、Dashboard 及各 Agent 的版本，暂停新任务派发，等待当前任务结束并完成数据备份。"
---

本指南介绍本地容器和 Kubernetes 两种部署方式的升级流程。升级前需记录 Core、Dashboard 及各 Agent 的版本，暂停新任务派发，等待当前任务结束并完成[数据备份](/docs/operations/backup/)。

## 本地升级

在原部署用户下重新运行[安装命令](/docs/quickstart/)。确认安装器识别了原配置和数据目录，选择保留数据的升级路径。在 Bash 中可用 `-v 1.2.9` 这样的参数指定目标版本。若检测不到原配置，先恢复环境文件。

## Kubernetes 升级

对主线支持的 Helm 部署，在 Core 源码根目录设置 `VERSION` 为目标 Chart 版本号，省略 v 前缀。先做预览，核对集群、命名空间、CRD 和镜像。

```bash
helm repo update
python3 install/k8s_upgrade.py --version "$VERSION"
```

确认范围后以相同参数追加 `--apply`。已有自定义镜像的成员需单独检查。完成后验证旧会话、模型调用、任务派发和文件读取。[详细步骤](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/zh-cn/usage/deployment/kubernetes.md)

## 选择升级后的第一组检查

用升级前记录的账号、团队和文件逐项验证。先读旧数据，再测试新写入，最后再恢复日常派发。

1. 找到升级前的一条聊天消息和已验收的任务，打开对应附件。
2. 给 Manager 发送新的短问题，核对回复来自预期成员。再让一位已有 Worker 完成一次只读任务。
3. 查看成员实际使用的运行时镜像。新成员成功、旧成员失败时，先比较旧配置和授权，再判断是否需要重建。

出现旧数据不可见或新写入失败时，先暂停后续变更，保留版本和第一条错误。涉及数据结构变化的升级，应按该版本的恢复说明处理，避免只替换镜像就继续写入。
