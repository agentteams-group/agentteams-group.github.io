---
layout: ../../../../layouts/DocsLayout.astro
description: "An AgentTeams backup covers deployment settings, agent workspaces and persistent data. Deployments with an external Matrix server or object storage also require backups of those services."
---

An AgentTeams backup covers deployment settings, agent workspaces and persistent data. Deployments with an external Matrix server or object storage also require backups of those services.

## Inventory local data

The defaults are `~/agentteams-manager.env` and `~/agentteams-manager`. Inspect volumes with `docker volume inspect agentteams-data agentteams-dashboard-data`. For a custom prefix, use the mounts on the running containers.

## Create and test a backup

Quiesce writes and take consistent snapshots of volumes and workspaces. Include external Matrix data and object storage. Protect credentials with encryption. Restore the same version in isolation, verify sign-in, message history and sample files, then switch traffic.

The installer’s automatic copy covers configuration only. For a cold kine backup and Controller rollback, see the [upgrade tool](https://github.com/agentscope-ai/AgentTeams/blob/main/install/README.md).

## Rehearse restoring one task

Before backup, record a completed test task ID, review timestamp, a short room message and the checksum of a non-sensitive attachment. Isolate outbound delivery and scheduled work in the restored environment to avoid duplicate notifications.

| Restore check | First place to investigate |
| --- | --- |
| Login works but history is missing | Connected Matrix instance and snapshot time |
| Task exists but attachment fails | Object storage location, identity and revision |
| File exists but task state is stale | Whether metadata and files represent the same write window |

Record restoration time and the latest recoverable submission. Use both to plan backup frequency and upgrade windows.
