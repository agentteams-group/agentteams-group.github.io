---
layout: ../../../layouts/DocsLayout.astro
description: "官网、Dashboard 和 Core 支持独立开发。官网可在本地直接预览，Dashboard 可连接已有的测试工作区，Core 的命令行工具可单独编译和测试。"
---

官网、Dashboard 和 Core 支持独立开发。官网可在本地直接预览，Dashboard 可连接已有的测试工作区，Core 的命令行工具可单独编译和测试。

## 官网文档：预览一次修改

准备 Git 和 Node.js 24。首次安装依赖请使用仓库锁文件。

```bash
git clone https://github.com/agentteams-group/agentteams-group.github.io.git
cd agentteams-group.github.io
node --version
npm ci
npm run dev
```

打开终端显示的地址，默认是 `http://localhost:4321/docs/`。修改 `src/pages/docs/index.md` 中的一行正文，保存后查看页面。英文对应文件在 `src/pages/docs/en/index.md`。新增页面还要在 `src/lib/docs.ts` 登记两个标题和路径。

按 Ctrl+C 停止预览，运行 `npm run check`、`npm test` 和 `npm run build`。静态构建会检查站内链接和章节锚点。若提示缺少锚点，先找报错中的来源页，再检查目标页的标题是否改过。

## Dashboard：连接测试工作区

使用 Node.js 22 或更新版本。先准备能正常登录的测试实例；没有后端时可先[完成本地安装](/docs/quickstart/)。只改页面的情况下可以继续使用这套服务。

```bash
git clone https://github.com/agentteams-group/agentteams-dashboard.git
cd agentteams-dashboard
npm ci --no-audit --no-fund --legacy-peer-deps
cp .env.example .env
```

只在首次配置时复制示例。编辑本地 `.env`，对照部署输出核对三个值。

| 变量 | 填什么 |
| --- | --- |
| `AGENTTEAMS_CONTROLLER_URL` | 开发服务器能访问的 Controller 地址，用于读取团队和任务 |
| `NEXT_PUBLIC_MATRIX_API_URL` | 聊天使用的 Matrix 服务地址，避免把 Dashboard 页面路径填到这里 |
| `MATRIX_HOMESERVER_ALLOWLIST` | 使用私网主机时，填写受信任的 Matrix 主机名，多个名称以逗号分隔 |

```bash
npm run dev
```

首次启动会准备预览和语音资源。打开 `http://localhost:3000`，用测试账号查看一个团队并发一条消息。看得到成员但发不出消息，先查 Matrix 地址；能聊天但看板为空，查 Controller 连接和当前团队权限。容器内的服务名在宿主机上未必可解析。

## Core：先跑一个不需要服务器的命令

使用 `agentteams-controller/go.mod` 指定的 Go 工具链。以下步骤会下载依赖，运行 CLI 测试，再执行本地二进制的帮助命令。

```bash
git clone --recurse-submodules https://github.com/agentscope-ai/AgentTeams.git
cd AgentTeams/agentteams-controller
go test ./cmd/agt
go build -o ./agt ./cmd/agt
./agt task --help
```

看到任务子命令列表说明本地代码已编译运行。要把改动带进容器，请回到仓库根目录，按 [Core 镜像构建](/docs/development/build/)操作。只修改原生端时，改用[客户端构建指南](/docs/deploy/build-clients/)。
