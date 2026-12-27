# Google Antigravity and Qoder on Docker / Docker 订阅运行时

Starting with v1.3.2, the Bash and PowerShell installers select matching Docker images. Antigravity supports all three roles. Qoder subscription supports Leaders and Workers. Choose `qoder-subscription` and authorize each Worker separately. Keep Matrix E2EE off.

v1.3.2 镜像发布后，Bash 和 PowerShell 安装器会自动选用同版本镜像。Google Antigravity 支持 Manager、负责人和成员。Qoder 支持负责人和成员，选择 `qoder-subscription` 后逐个授权。请关闭 Matrix 端到端加密。自定义镜像可设置 `AGENTTEAMS_ANTIGRAVITY_IMAGE` 或 `AGENTTEAMS_QODER_SUBSCRIPTION_IMAGE`。

[Build and sign in before publication / 发布前本地构建和手机授权](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/integrations/subscription-harnesses.md)

## Local Antigravity example / Antigravity 本地示例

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
