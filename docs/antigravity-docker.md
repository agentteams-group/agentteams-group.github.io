# Antigravity on Docker / Docker 安装 Antigravity

Experimental. Use the [matching embedded Controller](https://github.com/agentscope-ai/AgentTeams/pull/2045),
[Dashboard](https://github.com/agentteams-group/agentteams-dashboard/pull/451) and
[trusted Harness image](https://github.com/agentteams-group/agentteams-harness-antigravity/pull/1).
The default release images do not include this integration. Set the following
environment variables before running the Bash or PowerShell installer.

实验功能。请使用上方三个链接对应的版本构建镜像，默认发布版还没有这项功能。
运行 Bash 或 PowerShell 安装脚本前，请先设置以下环境变量。

| Environment | Value / 取值 |
| --- | --- |
| AGENTTEAMS_INSTALL_EMBEDDED_IMAGE | Matching embedded image / 配套的内嵌控制器镜像 |
| AGENTTEAMS_DASHBOARD_IMAGE | Matching Dashboard image / 配套的控制台镜像 |
| AGENTTEAMS_ANTIGRAVITY_IMAGE | Trusted image reference pinned by digest / 按摘要固定的可信运行时镜像 |
| AGENTTEAMS_MANAGER_RUNTIME | antigravity |
| AGENTTEAMS_DEFAULT_WORKER_RUNTIME | antigravity |
| AGENTTEAMS_MATRIX_E2EE | 0 |

For unified entry, build Dashboard with `--build-arg NEXT_PUBLIC_BASE_PATH=/dashboard`.
The installer checks its image label before starting services. For local Bash
tests, tag all three images under `agentteams/` (for example,
`agentteams/antigravity:local-20261226190147`) to use the local Docker cache.
Use a new resource prefix, unused ports and a fresh data volume name. Let
the installer create the volume.

使用统一入口时，构建 Dashboard 需传入 `--build-arg NEXT_PUBLIC_BASE_PATH=/dashboard`，
安装器会在启动前检查镜像标签。用 Bash 在本机测试时，三个镜像均使用
`agentteams/` 前缀，安装器就可以直接使用本地镜像。请指定独立的资源前缀、
未占用端口和新的数据卷名称，让安装器创建数据卷。

For a fresh native installation, leave the model API key unset. When the login
socket is ready, open Model Connections in Dashboard, select the Manager and
complete Google sign-in. Enter the one-time code only in the secure form.
Repeat for each new Leader and Worker. With an authorized Manager you can
also request the secure form by direct message. A listening socket alone
does not confirm account eligibility or inference. Keep the member UID
and Docker volume for recreation. Do not share login volumes between members.

新装时无需模型 API Key。登录服务启动后，在控制台的模型连接页选择 Manager，
按提示登录 Google，只在安全表单里填写一次性授权码。新建 Leader 和 Worker
时分别授权。Manager 授权后也可以通过私聊申请安全表单。
登录服务就绪仅代表可以开始授权，账号资格和模型调用仍需实际验证。
重建时保留成员 UID 和对应的 Docker 卷，不要在成员之间共享授权卷。
