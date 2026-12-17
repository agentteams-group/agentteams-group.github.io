---
layout: ../../../layouts/DocsLayout.astro
description: "本文以修复 Dashboard 任务卡片的标题遮挡问题为例，介绍如何提交 Issue、在本地验证改动并发起 Pull Request。"
---

本文以修复 Dashboard 任务卡片的标题遮挡问题为例，介绍如何提交 Issue、在本地验证改动并发起 Pull Request。

## 在改代码之前

在[仓库列表](/docs/contribute/)中选择 Dashboard，搜索现有 Issue。找一条短标题和一条长标题，用同一账号切换宽屏和窄屏。记录浏览器、窗口宽度、Dashboard 版本，以及问题是否也出现在任务详情。

> 示例：窗口宽 390 像素时，一条 50 字的任务标题遮住了“待验收”。短标题显示正常。预期标题换行后状态仍可见，点击卡片仍能打开原任务。

## 在独立分支验证

先在 GitHub 上 Fork 目标仓库。在你从上游克隆的干净目录里创建分支，添加自己的 Fork 作为推送目标。将下方的 YOUR_NAME 换成自己的账号。

```bash
git switch -c fix/task-title-wrap
git remote add fork https://github.com/YOUR_NAME/agentteams-dashboard.git
npm run typecheck
npm test -- src/components/dashboard/sections/projects
```

改动后重复原来的两组标题，再测一次英文界面。测试命令只覆盖指定目录，还需在浏览器里确认实际换行和点击区域。只提交相关文件，逐项检查暂存区，特别是截图、日志和 `.env`。

```bash
git add -p
git diff --cached
git commit -m "Keep task status visible beside long titles"
git push -u fork fix/task-title-wrap
```

## 写一份容易复查的 PR

1. 在上游仓库发起 PR，填写关联 Issue、原始现象和预期结果。附同尺寸的改动前后截图，隐去真实用户和工作区信息。
2. 写明运行过的命令、复测过的窗口尺寸和未覆盖的平台。只在浏览器里验证过，就写清楚验证范围。
3. 如果修改了 Harness 和 Core，分别说明两个 PR 的依赖关系。先让独立仓库的实现可用，再在 Core 中更新子模块指针，核对固定提交。

也可以看看[研发小队处理社区 Issue 的案例](/examples/community-contribution/)，了解如何把复现、修复、测试和人工评审拆开。
