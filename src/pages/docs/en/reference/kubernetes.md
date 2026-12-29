---
layout: ../../../../layouts/DocsLayout.astro
description: "The Helm chart defines deployment defaults. Kubernetes custom resources describe the desired state of individual Managers, Workers and teams. The installed CRDs determine the available fields and types."
---

The Helm chart defines deployment defaults. Kubernetes custom resources describe the desired state of individual Managers, Workers and teams. The installed CRDs determine the available fields and types.

## Inspect installed resources

```bash
kubectl api-resources --api-group=agentteams.io
kubectl explain worker.spec --api-version=agentteams.io/v1beta1
helm repo add agentteams https://agentteams.cloud/helm-charts
helm show values agentteams/agentteams
```

Check the installed fields before writing YAML. See [resource definitions](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/resource-management.md).

## Choose the right field

The chart owns `manager.runtime` and `worker.defaultRuntime`. Worker fields `spec.runtime`, `spec.model` and `spec.skills` configure one agent. Team references existing members in `spec.workerMembers`, with one `team_leader`.

## Trace one agent’s runtime

Check the release, resources and running images in order. Substitute your actual namespace.

```bash
helm list -n agentteams-system
kubectl get workers.agentteams.io -n agentteams-system
kubectl get pods -n agentteams-system -o custom-columns='NAME:.metadata.name,IMAGES:.spec.containers[*].image'
```

When old and new agents differ, check for an explicit `spec.runtime` before comparing installation defaults. If a Pod still uses an older image, inspect resource state and controller events to see whether the change took effect.
