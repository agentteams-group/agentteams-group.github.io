---
layout: ../../../layouts/DocsLayout.astro
description: "本地卸载会清除目标实例的容器、网络、数据卷、环境文件和工作空间。临时停机可直接停止相关容器，保留配置和数据。"
---

本地卸载会清除目标实例的容器、网络、数据卷、环境文件和工作空间。临时停机可直接停止相关容器，保留配置和数据。

## 确认范围

核对实例前缀、挂载目录和数据卷，先完成[可恢复的备份](/docs/operations/backup/)。同机多实例时使用原部署账号和配置。

## 运行卸载

确认要清除本地实例后，在 Bash 执行下列命令。Windows 用户将官网 PowerShell 脚本保存为 install.ps1 后执行 `.\install.ps1 uninstall`。

```bash
bash <(curl -fsSL https://agentteams.cloud/install.sh) uninstall
```

Kubernetes 部署按 Release 名和命名空间使用 Helm 卸载，另行盘点保留的 PVC 和共享 CRD，避免影响共用集群的其他部署。

## 哪些资源需要单独确认

- 多套实例共用主机时，先对照目标前缀、端口和挂载路径。发现共享目录时，先确定哪些文件仍被其他实例读取。
- 连接外部数据库、对象存储或聊天服务时，由相应管理员确认数据保留范围。卸载本机服务无法证明外部数据已被删除。
- 专门为这套实例签发的访问凭据，在确认没有其他使用者后由管理员撤销。共享凭据要先完成使用方迁移。

卸载结束后，对照事前清单查看 `docker ps -a` 和 `docker volume ls`。只核对目标资源，保留已验证的备份。
