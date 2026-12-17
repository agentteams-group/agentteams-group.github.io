---
layout: ../../../../../layouts/DocsLayout.astro
description: "An agent is an AI team member with an assigned role. Members & teams → Agents supports Worker creation and import, model and skill configuration, and status checks."
---

An agent is an AI team member with an assigned role. Members & teams → Agents supports Worker creation and import, model and skill configuration, and status checks.

## Model, runtime and workspace

The **model** interprets requests and reasons about them. The **runtime** handles conversations, tools and execution. The **workspace** holds role instructions, skills and files. Two agents using the same model can have different jobs.

## Create or import

Choose a unique name, role, model and [runtime](/docs/en/harness/compare/). Before [importing a template](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/import-worker.md), inspect prompts, scripts and required tools. Verify assigned skills and access with a test request.

## Manage the lifecycle

Wake a sleeping member and wait for readiness. Test changes to its role or workspace in a new conversation. Before removal, inspect team dependencies, open tasks and files to retain.

## Check readiness at three levels

1. **Can it respond?** Ask the agent to state its role and current task. If sending fails, check chat connectivity. For silence after delivery, check status and model.
2. **Does it understand its role?** Ask the host for a motion without starting. If it argues for one side, check role instructions and skills.
3. **Can it access the required resources?** Ask it to read a sample team document and verify its title. Test conversation and file access separately.

## Hand over work before retirement

Filter the [board](/docs/en/guide/workbench/tasks/) by agent. Separate active, pending-review and completed work. Ask the lead to reassign the first two groups and record files and pending approvals. If the agent leads a team, [transfer that responsibility](/docs/en/guide/members/teams/) first.

## Frequently asked questions

### Why is a ready agent missing from a team?

Ready describes the runtime. Open [Teams](/docs/en/guide/members/teams/) and check whether the Worker belongs to the intended team.

### Do I need a new agent for a new procedure?

[Distribute a skill](/docs/en/guide/assets/skills/) to the existing agent, check tool access and try a sample task.
