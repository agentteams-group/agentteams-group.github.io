---
layout: ../../../../layouts/DocsLayout.astro
description: "The Controller exposes read endpoints for projects, workflows, task steps and pending decisions. Paths are relative to the Controller service. Requests require an authorized identity and the gateway prefix configured for the deployment."
---

The Controller exposes read endpoints for projects, workflows, task steps and pending decisions. Paths are relative to the Controller service. Requests require an authorized identity and the gateway prefix configured for the deployment.

## Follow a project

1. `GET /api/v1/projects` lists visible projects. Filter with `team`.
2. `GET /api/v1/projects/{id}/workflow` reads workflow state and dependencies.
3. `GET /api/v1/projects/{id}/tasks/{taskId}` returns step details.
4. `GET /api/v1/projects/{id}/attention` lists items awaiting attention.

## Handle errors

Use IDs from the response. For an empty list check the team and project type. Check identity for 403 and path or version for 404. [Request and response examples](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/project-workflow-api.md)

## Investigate a paused debate

Identify the squad and parent task first. Substitute IDs from the responses for `{id}` and `{taskId}` below. A display title alone is insufficient.

```http
GET /api/v1/projects?team=debate-cup
GET /api/v1/projects/{id}/workflow?team=debate-cup
GET /api/v1/projects/{id}/tasks/{taskId}?team=debate-cup
GET /api/v1/projects/{id}/attention?team=debate-cup
```

Use the workflow to locate the earliest incomplete step, details to inspect assignment and execution, and attention to check pending decisions. Keep the team parameter when project IDs overlap across teams. Compare timestamps and status with the [board](/docs/en/guide/workbench/tasks/) under the same identity.
