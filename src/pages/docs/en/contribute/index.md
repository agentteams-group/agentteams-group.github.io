---
layout: ../../../../layouts/DocsLayout.astro
description: "AgentTeams maintains separate repositories for its core services, web dashboard, native clients and website. The main repository includes several agent runtimes as Git submodules."
---

AgentTeams maintains separate repositories for its core services, web dashboard, native clients and website. The main repository includes several agent runtimes as Git submodules.

## Choose a repository by feature

| Component | Repository and source paths | Verification |
| --- | --- | --- |
| Scheduling, lifecycle, access, built-in roles | [AgentTeams](https://github.com/agentscope-ai/AgentTeams) under `agentteams-controller/`, `manager/agent/` and `helm/agentteams/` | Compare the task view with the Controller response |
| Browser board, conversations, settings and plugins | [agentteams-dashboard](https://github.com/agentteams-group/agentteams-dashboard) under `src/components/dashboard/sections/` | Repeat the action after reloading the dev server |
| iOS, macOS and Android | [agentteams-app-client](https://github.com/agentteams-group/agentteams-app-client) under `ios/`, `macos/` and `android/` | Test on the matching device or simulator |
| Website, bilingual docs and installer entry points | [agentteams-group.github.io](https://github.com/agentteams-group/agentteams-group.github.io) under `src/pages/`, `public/` and `scripts/` | Follow both language links and build the static site |

Suppose a report was submitted but the phone still says “In progress.” Record the task ID and submission time. Compare the web view with the phone before and after refreshing. If a refresh fixes the phone, inspect mobile synchronization. If neither client shows a submission, check whether the agent submitted successfully.

## Runtimes and extensions

If an instruction fails on only one runtime, check its harness. The [Core submodule list](https://github.com/agentscope-ai/AgentTeams/blob/main/.gitmodules) maps the following directories to their repositories. Core pins a specific revision of each.

| Core path | Repository |
| --- | --- |
| `worker/` | [OpenClaw](https://github.com/agentteams-group/agentteams-harness-openclaw) |
| `qwenpaw/` | [QwenPaw](https://github.com/agentteams-group/agentteams-harness-qwenpaw) |
| `hermes/` | [Hermes](https://github.com/agentteams-group/agentteams-harness-hermes) |
| `deepseek-harness/` | [DeepSeek Harness](https://github.com/agentteams-group/agentteams-harness-deepseek) |
| `openhuman/` | [OpenHuman](https://github.com/agentteams-group/agentteams-harness-openhuman) |

Independent integrations include [Codex](https://github.com/agentteams-group/agentteams-harness-codex), [Claude Code](https://github.com/agentteams-group/agentteams-harness-claudecode), [Qoder](https://github.com/agentteams-group/agentteams-harness-qoder), [OpenCode](https://github.com/agentteams-group/agentteams-harness-opencode) and [Pi](https://github.com/agentteams-group/agentteams-harness-pi). Check the [runtime comparison](/docs/en/harness/compare/) for supported roles and features.

## Related projects

- For server-side Matrix event storage and sync, see [tuwunel-agentteams](https://github.com/agentteams-group/tuwunel-agentteams). Start with the client for message layout and timestamps.
- Find shared skills and extensions in [agentteams-resources](https://github.com/agentteams-group/agentteams-resources) and the QwenPaw workbench plugin in [agentteams-qwenpaw-workbench](https://github.com/agentteams-group/agentteams-qwenpaw-workbench).
- For HarmonyOS work, see [AgentTeamsHarmony](https://github.com/agentteams-group/AgentTeamsHarmony). See [client downloads](/docs/en/deploy/clients/#apps) for available packages.

Once you pick a repository, [run it locally](/docs/en/contribute/local/) to reproduce the behavior before changing the code.
