interface Group {
  section?: [string, string];
  title: [string, string];
  pages: [path: string, zh: string, en: string, keywords?: string][];
}

const groups: Group[] = [
  {
    section: ['基础入门', 'Getting started'],
    title: ['了解 AgentTeams', 'About AgentTeams'],
    pages: [
      ['', '什么是 AgentTeams', 'What is AgentTeams?'],
      ['basics/features', '核心能力', 'Key capabilities'],
      ['basics/concepts', '核心概念', 'Core concepts', '角色 Manager Leader Worker Matrix'],
      ['basics/architecture', '系统架构', 'Architecture', 'Higress Controller 存储'],
    ],
  },
  {
    title: ['快速开始', 'Quickstart'],
    pages: [
      ['quickstart', '快速体验与安装', 'Try AgentTeams'],
      ['quickstart/model', '配置第一个模型', 'Connect your first model'],
      ['quickstart/agent', '一键部署辩论小队', 'Deploy the debate squad'],
      ['quickstart/task', '发起第一场辩论', 'Run your first debate'],
      ['quickstart/team', '小队角色与排错', 'Roles and troubleshooting'],
    ],
  },
  {
    title: ['部署与访问', 'Deployment & access'],
    pages: [
      ['deploy', '选择部署方式', 'Choose a deployment'],
      ['deploy/local', 'macOS / Linux 部署', 'macOS and Linux', 'Docker Podman'],
      ['deploy/windows', 'Windows 部署', 'Windows', 'PowerShell'],
      ['deploy/kubernetes', 'Kubernetes 部署', 'Kubernetes', 'Helm K8s'],
      ['deploy/dashboard', 'Dashboard 独立部署', 'Standalone Dashboard'],
      ['deploy/network', '网络连接配置', 'Network access', '局域网 公网 域名 HTTPS Cloudflare 证书'],
      ['deploy/build-clients', '从源码构建客户端', 'Build native clients', 'Xcode macOS iOS Android APK DMG'],
      ['deploy/clients', '客户端', 'Web and native clients', 'Web macOS iOS Android 扫码 手机'],
      ['deploy/ios', '用 AltStore 安装 iOS 客户端', 'Install on iOS with AltStore', 'IPA iPhone AltServer 签名 续签 侧载 sideload refresh'],
    ],
  },
  {
    title: ['开源贡献', 'Contributing'],
    pages: [
      ['contribute', '代码仓库与分工', 'Repository map', '生态 GitHub Core Dashboard App Harness'],
      ['contribute/local', '从源码运行项目', 'Run from source', '本地开发 环境 构建 Docker Node.js npm Go'],
      ['contribute/pull-request', '提交第一个改动', 'Your first pull request', 'Issue Fork PR 测试'],
    ],
  },
  {
    section: ['使用指南', 'User guide'],
    title: ['首页', 'Home'],
    pages: [
      ['guide/home', '工作概览与助手提醒', 'Overview and reminders', '正在推进'],
    ],
  },
  {
    title: ['助手', 'Assistant'],
    pages: [
      ['guide/assistant/chat', '与助手对话', 'Start a conversation', '平台助手 团队助手 Manager Leader 会话'],
      ['guide/assistant/proactive', '主动助手与提醒', 'Proactive reminders'],
      ['guide/assistant/messages', '图片、文件与语音输入', 'Images, files and voice'],
      ['guide/assistant/steer', '执行中补充指令', 'Steer an active run', '中断 介入'],
      ['guide/assistant/squads', '一键部署 AI 小队', 'Deploy a squad', '研发 辩论'],
    ],
  },
  {
    title: ['我的团队', 'My teams'],
    pages: [
      ['guide/my-teams/rooms', '团队工作群', 'Team rooms', '群聊 多 Agent 协作'],
      ['guide/my-teams/mention', '指定成员与群聊介入', 'Mention a teammate', '@ 插话'],
      ['guide/my-teams/share', '在群里共享文件', 'Share files in a room'],
    ],
  },
  {
    title: ['工作台', 'Workbench'],
    pages: [
      ['guide/workbench/tasks', '任务看板', 'Task board', '任务拆解 依赖 进度 暂停 恢复 重新规划'],
      ['guide/workbench/review', '人工确认与验收', 'Approvals and acceptance', '审批 待办'],
      ['guide/workbench/rework', '局部返工', 'Rework a step', '重跑'],
      ['guide/workbench/artifacts', '产物', 'Artifacts', '预览 下载'],
      ['guide/workbench/coding', '编码执行', 'Coding runs', 'CLI 日志'],
    ],
  },
  {
    title: ['资产中心', 'Asset center'],
    pages: [
      ['guide/assets/models', '模型', 'Models', '模型服务商 自定义 本地模型 切换 授权 API Key'],
      ['guide/assets/tools', '工具', 'Tools and MCP', 'MCP Server 凭证 安全输入'],
      ['guide/assets/skills', '技能', 'Skills', 'Skill 分发 更新 自定义'],
      ['guide/assets/knowledge', '知识库', 'Knowledge base', '记忆 知识图谱'],
      ['guide/assets/files', '文件', 'Files', '个人文件 团队文件 共享'],
    ],
  },
  {
    title: ['成员与团队', 'Members & teams'],
    pages: [
      ['guide/members/agents', 'Agent', 'Agents', 'Worker 创建 导入 Harness 角色 工作空间 生命周期'],
      ['guide/members/users', '用户', 'Users', '权限 角色 Human'],
      ['guide/members/teams', '团队', 'Teams', 'Leader 成员 拓扑'],
    ],
  },
  {
    title: ['观测与治理', 'Observability & governance'],
    pages: [
      ['guide/observability/monitor', '监控面板', 'Monitoring', 'CPU 内存'],
      ['guide/observability/tracing', 'Tracing', 'Tracing', '链路追踪 模型调用 工具执行 Langfuse'],
      ['guide/observability/audit', '操作审计', 'Audit log'],
    ],
  },
  {
    title: ['设置', 'Settings'],
    pages: [
      ['guide/settings/automation', '管理与自动化', 'Management and automation', '流程 循环'],
      ['guide/settings/connection', '连接、客户端与后端', 'Connections and backends', 'Controller'],
      ['guide/settings/preferences', '聊天与外观', 'Chat and appearance', '主题'],
      ['guide/settings/plugins', '插件与更新', 'Plugins and updates'],
    ],
  },
  {
    section: ['进阶指南', 'Advanced'],
    title: ['Agent Harness', 'Agent Harness'],
    pages: [
      ['harness/compare', '选型与能力对比', 'Choose a runtime', '运行时'],
      ['harness/runtimes', '各运行时配置', 'Configure runtimes', 'QwenPaw Hermes Codex Claude Code DeepSeek OpenHuman OpenClaw'],
    ],
  },
  {
    title: ['集成与扩展', 'Integrations'],
    pages: [
      ['integrations/github', 'GitHub', 'GitHub'],
      ['integrations/chat', '钉钉与 Matrix', 'DingTalk and Matrix'],
      ['integrations/gateway', 'Higress 与 Nacos', 'Higress and Nacos'],
      ['integrations/telemetry', 'OpenTelemetry 与 Langfuse', 'OpenTelemetry and Langfuse'],
    ],
  },
  {
    title: ['场景实践', 'Tutorials'],
    pages: [
      ['/examples/development-squad/', 'AI 研发小队', 'Development squad'],
      ['/examples/debate-squad/', 'AI 辩论小队', 'Debate squad'],
      ['/examples/community-contribution/', '社区 Issue 修复', 'Fix a community issue'],
      ['examples/coding', '多 Agent 协同编程', 'Collaborative coding'],
    ],
  },
  {
    title: ['运维指南', 'Operations'],
    pages: [
      ['operations/upgrade', '升级与版本管理', 'Upgrade an installation'],
      ['operations/backup', '存储、备份与恢复', 'Backup and restore'],
      ['operations/diagnosis', '日志与故障诊断', 'Diagnostics and logs'],
      ['operations/uninstall', '卸载', 'Uninstall'],
    ],
  },
  {
    title: ['开发者指南', 'Development'],
    pages: [
      ['development/build', '源码构建与本地开发', 'Build and contribute', '贡献指南'],
      ['development/controller', 'Controller 与 TeamHarness', 'Controller and TeamHarness', '协作机制'],
      ['development/harness', '接入自定义 Harness', 'Add a runtime'],
      ['development/plugins', 'Dashboard 插件开发', 'Dashboard plugins'],
    ],
  },
  {
    title: ['参考手册', 'Reference'],
    pages: [
      ['reference/cli', 'CLI 命令', 'CLI commands', 'agt'],
      ['reference/api', 'Controller API', 'Controller API'],
      ['reference/env', '环境变量', 'Environment variables', '端口'],
      ['reference/kubernetes', 'Kubernetes CRD 与 Helm', 'Kubernetes CRDs and Helm'],
      ['reference/versions', '版本兼容性', 'Version compatibility'],
    ],
  },
  {
    title: ['常见问题', 'Troubleshooting'],
    pages: [
      ['faq/setup', '安装、启动与网络', 'Installation and access', '登录'],
      ['faq/resources', '模型与工具', 'Models and tools', '401 403'],
      ['faq/tasks', 'Agent 无响应与任务异常', 'Unresponsive agents and tasks', '卡住'],
    ],
  },
];

export function documentation(english: boolean) {
  const language = english ? 1 : 0;
  return groups.map(group => ({
    section: group.section?.[language],
    title: group.title[language],
    pages: group.pages.map(([path, zh, en, keywords]) => {
      const suffix = path && !path.startsWith('/') ? path + '/' : path;
      const chinesePath = suffix.startsWith('/') ? suffix : '/docs/' + suffix;
      const englishPath = '/docs/en/' + suffix.replace(/^\//, '');
      return {
        href: english ? englishPath : chinesePath,
        alternate: english ? chinesePath : englishPath,
        label: english ? en : zh,
        keywords: [zh, en, keywords].join(' '),
        chapter: group.title[language],
      };
    }),
  }));
}
