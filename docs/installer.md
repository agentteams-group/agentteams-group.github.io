# 官网稳定安装脚本

官网入口为 `https://agentteams.cloud/install.sh`，由本仓的
`public/install.sh` 随网站构建和 OSS 发布。它是完整脚本，运行时不再从 GitHub `main` 下载安装器。
域名、网关和 OSS 首次部署完成后，此地址才对外可用。

```bash
curl -fsSL https://agentteams.cloud/install.sh | bash
```

在 Bash 或 zsh 终端中，可以用 `-v <版本号>` 指定安装版本。

```bash
bash <(curl -fsSL https://agentteams.cloud/install.sh) -v 1.2.9
```

`-v` 优先于 `AGENTTEAMS_VERSION`。目标版本的镜像不可用时，安装会报错。

在交互式终端中执行。官网脚本先完整解析，再将安装向导的输入连接到 `/dev/tty`，
因此管道中的脚本内容不会被当成向导答案；无需在当前目录保存脚本。可直接在浏览器中打开脚本地址审阅。

也可以先下载审阅，再通过 `bash agentteams-install.sh` 执行。文件执行会保留标准输入，
兼容重定向答案。无终端的自动化执行需在 `bash` 一侧设置 `AGENTTEAMS_NON_INTERACTIVE=1`，
并提供安装器要求的配置变量；缺少终端的交互式管道执行会在安装前退出。

模型连接检查仅用于提示。密钥错误、模型不存在或连接超时不会中止安装，
也无需确认后才能继续；欢迎消息由后台在模型可用后发送。安装完成仍会检查
Manager 运行时、Matrix 和 Dashboard 是否就绪，基础服务启动失败会明确报错。

Bash 与 PowerShell 的正常输出使用所选语言，按镜像准备、服务就绪和访问入口显示进度。
镜像拉取明细与容器 ID 保存在详细日志中，失败时保留错误信息。完成提示明确标注
Dashboard 地址并只显示一次；模型未验证或不可用时先引导检查配置，手机 Matrix 地址
仅在已开放局域网访问且检测到本机局域网 IP 时显示。

重复执行默认沿用已有配置、凭据、数据卷和工作空间。升级时同步更新已保存的
Manager 镜像配置，并等待目标镜像的容器就绪；模型和运行时设置不因此重写。
容器、网络、数据卷与 Podman 自启服务统一从 `AGENTTEAMS_RESOURCE_PREFIX` 派生，默认 `agentteams-`，
兼容已有单实例名称。需要同机另起实例时，设置不同前缀及空闲端口，并使用独立
工作空间；配置文件默认是 `~/<前缀>manager.env`。Bash 和 PowerShell 均支持该变量。
后续指定同一配置文件即可恢复保存的前缀；显式前缀与文件不一致时，会在修改资源前停止。

## Manager 运行时

向导支持选择 OpenClaw、QwenPaw、Hermes、DeepSeek Harness 和 Codex。
自动化安装可设置 `AGENTTEAMS_MANAGER_RUNTIME`，Manager 与 Worker 复用对应的
Harness 镜像。Hermes、DeepSeek Harness 的共享 Manager 镜像需要 Core v1.2.7+。
DeepSeek Harness 和 Codex 不支持 Matrix E2EE，请设置 `AGENTTEAMS_MATRIX_E2EE=0`。

已发布的 v1.2.7 Codex 镜像仅支持 Worker/Leader。安装 Codex Manager 时，需要同时设置
`AGENTTEAMS_INSTALL_MANAGER_IMAGE`（或 `AGENTTEAMS_INSTALL_CODEX_WORKER_IMAGE`）与
`AGENTTEAMS_INSTALL_EMBEDDED_IMAGE`，使用包含 Codex Manager 支持的自建镜像。
模型路由必须支持 Responses API。新镜像发布后再更新官网默认稳定组合。

本次支持启动时选择运行时，不承诺跨 Harness 热切换时转移会话游标；
相关重放问题见 [AgentTeams #1631](https://github.com/agentscope-ai/AgentTeams/issues/1631)。

## 为 QwenPaw 和 DeepSeek Worker 配置 ChatGPT 订阅

使用支持浏览器授权的 Core 和 Dashboard，在运行 Bash 或 PowerShell 安装器前，按需设置下列环境变量。可以只配置其中一项。

| Worker 运行时 | 专用镜像变量 |
| --- | --- |
| `qwenpaw-chatgpt` | `AGENTTEAMS_QWENPAW_CHATGPT_IMAGE` |
| `deepseek-harness-chatgpt` | `AGENTTEAMS_DEEPSEEK_CHATGPT_IMAGE` |

按 [Core 订阅镜像构建说明](https://github.com/agentscope-ai/AgentTeams/blob/main/shared/chatgpt/README.md) 准备对应镜像，建议用不可变摘要指定。安装器将显式配置保存到实例环境文件并传给 Docker 控制端，升级时沿用，调用时传入的新值优先。未配置的订阅镜像留空。普通 Worker 的镜像选择和 Codex 设备码登录不受影响。

创建订阅 Worker 后，在本机通过 `http://127.0.0.1` 和实际端口打开 Dashboard。每个成员分别授权，使用统一入口时保留 `/dashboard/` 路径。

## Dashboard 独立启动

Dashboard 入口为 `https://agentteams.cloud/agentteams-dashboard.sh`，完整文件为
`public/agentteams-dashboard.sh`，版本、来源 commit 和校验值单独保存在 `dashboard-installer-release.json`。

```bash
curl -fsSL https://agentteams.cloud/agentteams-dashboard.sh | bash
```

此脚本用于在同一台主机的已有 AgentTeams 环境中补装 Dashboard：Docker / Podman 必须可用，
并且 `agentteams-net` 网络已存在。若主安装流程已启用 Dashboard，直接访问其地址，无需重复安装。
按向导确认 Controller、Matrix 和 Higress 地址，默认访问 `http://127.0.0.1:13000`。

官网副本校正该 Release 脚本的默认镜像版本，默认仅绑定本机；显式设置 `AGENTTEAMS_LOCAL_ONLY=0`
仍可选择局域网访问。镜像拉取失败会停止，不从下载目录的父目录寻找 Dockerfile 并构建。
`update` 子命令重新拉取已保存配置中的镜像，失败时保留当前容器；它不自动切换到官网新选择的版本。

单独更新官网 Dashboard 脚本使用 `npm run installer:update:dashboard -- vX.Y.Z`，
遵循下面相同的验收与发布流程。许可证为 `public/agentteams-dashboard.LICENSE`。

## 当前版本与修改范围

- `installer-release.json` 的版本、commit 和发布时间标识选定的 Core Release；`sha256` 标识当前官网安装脚本内容。`importedFrom` 单独保留最初导入脚本的来源与校验值，不随 Core 版本更新。
- AgentTeams 与 Dashboard 的当前 Release 版本和 commit 分别以 `installer-release.json`、`dashboard-installer-release.json` 为准，页面读取同一份元数据。
- Core 安装逻辑在官网仓库独立维护，支持交互式管道启动，并将默认镜像版本固定为选定的稳定版本；向导返回上一步时仍恢复这个默认值。
- 默认路径执行完整镜像集合预检，缺少稳定镜像时停止。指定版本的 embedded 镜像拉取失败也停止，禁止隐式回退到 `latest`。
- 显式设置 `AGENTTEAMS_VERSION` 或镜像覆盖变量仍按用户配置解析；这属于用户自选配置，不属于官网默认稳定组合。
- Dashboard 保持独立版本；从 Core 1.2.7 起，六种 Worker 默认使用 `agentteams-harness-xxx` 镜像并跟随 Core 版本，Manager 复用 OpenClaw / QwenPaw 镜像。容器镜像仍由上游镜像仓库提供；官网不托管镜像，不保证镜像仓库的网络可用性。
- 上游许可证保存在 `public/agentteams-install.LICENSE`，脚本头部保留来源与修改说明。

## 升级稳定版本

维护者需要 Node.js 24、Bash、curl 和已登录的 GitHub CLI（`gh`）。升级是显式维护操作，不在每次网站构建中自动运行。

1. 等待上游正式 Release 和对应平台镜像发布完成。
2. 在官网分支执行 `npm run installer:update -- vX.Y.Z`，使用实际 Release tag。`main`、`latest`、草稿和预发布均不接受。
3. Core 更新器核实 Release 与 commit 后，更新本仓安装器的稳定版本、别名及校验和，不下载 Core 脚本。版本标记缺失或重复、Bash 语法错误时停止，不写入文件。六种 Harness 默认镜像从最终选择的 Core 版本解析，独立版本和镜像覆盖保持有效，历史版本仍使用对应的兼容镜像。Dashboard 更新器仍按其发布 commit 下载独立脚本与许可证。
4. 审阅本仓安装器、镜像默认值及 `installer-release.json` 的差异；安装逻辑直接在本仓修改并补充行为测试。
5. 在干净的 Linux/macOS 容器环境中验收真实安装和需要支持的升级场景，再运行 `npm run check`、`npm test`、`npm run build`、`npm run deploy:plan`。
6. 合并官网 `main`，由现有 `Website` Actions 发布。页面上的稳定版本提示自动读取同一份元数据。

CI 的测试使用模拟容器命令，不会安装 Docker、启动 Agent 或调用模型 API；不能替代新版本的真实安装验收。
网站普通构建只使用已提交文件，不请求最新 Release，也不会自动修改已选中的稳定版本。

## 发布、缓存与回滚

- 构建和上传前检查安装脚本及许可证必须存在，SHA-256 必须匹配元数据，安装脚本必须通过 `bash -n`。
- 两个脚本均以 `text/plain; charset=utf-8` 和 `Cache-Control: no-cache` 上传；网关须保留这些响应头，避免对脚本强制套用长缓存。
- 脚本与其他静态资源在 HTML 之前上传。配置 `SITE_URL` 后，线上检查会验证脚本的状态码、Content-Type、缓存头及逐字节内容，防止网关将脚本路径回退到首页。
- 回滚官网成功构建的完整 artifact，会同时恢复安装脚本及页面。见 [部署文档](deployment.md)。
- 若只回退安装版本，需要一并恢复该脚本、许可证和对应的 `installer-release.json` 或 `dashboard-installer-release.json`，重新检查并发布。

稳定入口是可更新地址。它解决官网发布与上游开发分支不同步的问题；版本镜像采用上游 tag，并非 digest 固定。

Windows PowerShell 安装器发布在 `/install.ps1`，与 Bash 安装器一起在官网仓库维护，默认使用同一个选定的 Core 稳定版本；校验和记录在 `installer-release.json` 的 `powershell` 字段，发布时校验内容并以不缓存的纯文本提供。

`/install.sh`、`/install.ps1` 是推荐入口；旧 `/agentteams-install.sh`、`/agentteams-install.ps1` 保留，内容与短地址逐字节一致，由同一同步流程生成并校验。

## 独立维护

Core 安装器的唯一源文件为 `public/install.sh` 和 `public/install.ps1`，不再从 AT 仓库导入实现。修改源文件后执行 `npm run installer:update -- vX.Y.Z`，使用元数据中的当前版本。同版本执行时保留已有脚本逻辑，刷新别名与校验和；内容未变时重复执行不产生差异。功能变更必须通过本仓测试和安装验收。切换版本时需验证六种 Harness 镜像可用性，并单独审阅 Dashboard 的兼容版本；Core 更新不自动变更 Dashboard 版本。Dashboard 独立安装器仍按其仓库发布流程导入。
