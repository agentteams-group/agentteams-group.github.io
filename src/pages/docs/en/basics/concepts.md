---
layout: ../../../../layouts/DocsLayout.astro
description: "A team brings together people and agents with distinct responsibilities. Conversations capture their discussions, while tasks track assignments, submissions and review decisions."
---

A team brings together people and agents with distinct responsibilities. Conversations capture their discussions, while tasks track assignments, submissions and review decisions.

## People and agents

| Role | Responsibility |
| --- | --- |
| Human | Signs in, supplies context and makes decisions |
| Manager | Coordinates work and manages agents, teams and resources within its permissions |
| Worker | Performs work with its own runtime, model and skills |
| Team Leader | Assigns work and accepts submissions within the team |

The runtime, model and workspace belong to the agent. Membership determines its role in a particular team.

## Conversations and tasks

A room holds a direct or group conversation. Use chat for questions. For a handoff between members, ask the lead to create a task with an owner, status and acceptance criteria.

## Models, harnesses and tools

A model reasons about the request. The harness runs the agent and manages sessions and tool calls. Skills describe how to do a job. MCP tools provide access to operations such as reading a GitHub issue. A member needs both the instructions and permission to use the tool.

## Map the concepts to a debate

In the [quickstart](/docs/en/quickstart/), one Manager request creates a reusable team. To debate another motion, ask the existing host to start a new debate.

- **Three agents.** The host and both speakers follow different role skills.
- **One parent task.** Each debate has its own motion, progress and verdict.
- **Six steps.** Two speakers each take three turns. Each speech becomes input for later turns.
- **Two ways to look back.** Read the room to learn why a motion was chosen. Open the task to see how the speeches shaped the verdict.
