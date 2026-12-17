---
layout: ../../../../layouts/DocsLayout.astro
description: "Runtime settings determine the execution environment for an agent. Deployment defaults apply to new agents without an explicit runtime. Migrating an existing agent also involves its image, workspace and session state."
---

Runtime settings determine the execution environment for an agent. Deployment defaults apply to new agents without an explicit runtime. Migrating an existing agent also involves its image, workspace and session state.

## Set the runtime

Inspect existing members in Members & teams → Agents. Set `spec.runtime` on a Worker. Helm uses `manager.runtime` for the Manager and `worker.defaultRuntime` for new Workers without an override.

| Runtime | Value | Configuration check |
| --- | --- | --- |
| QwenPaw | `qwenpaw` | Review migration requirements for old CoPaw images |
| Hermes | `hermes` | Verify Matrix sessions and assigned skills |
| Codex | `codex` | Check model protocol and image support for the role |
| Claude Code | `claudecode` | Build and select the experimental image explicitly |
| DeepSeek Harness | `deepseek-harness` | Check provider and room encryption |
| OpenHuman | `openhuman` | Check role support in the target release |
| OpenClaw | `openclaw` | Check memory and startup logs for legacy setups |

## Migrate a member

Save the workspace, skills and open task records. Try the new image with a test member. Check direct messages, group messages and history. Different runtimes may track history independently. Finish active tasks before migration and watch for replayed messages.

[Codex setup](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/integrations/codex.md) · [Claude Code guide](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/integrations/claude-code.md)

## Verify new and existing agents separately

Create a test agent with the new settings. Verify its image, first reply and one file read. Then check an existing agent’s original workspace, open tasks and recent chat. A new agent using the new default tells you little about an existing agent’s migration.

For the first conversation after migration, ask for a summary of the current assignment without external actions. Check for replayed instructions before resuming work.
