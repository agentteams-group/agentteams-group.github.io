---
layout: ../../../../layouts/DocsLayout.astro
description: "AgentTeams uses a Manager–Workers architecture. The Controller manages agents and their environments, Matrix carries conversations, and Higress controls access to models and tools."
---

AgentTeams uses a Manager–Workers architecture. The Controller manages agents and their environments, Matrix carries conversations, and Higress controls access to models and tools.

[![AgentTeams architecture](/architecture.svg)](/architecture.svg)

## Roles

A person provides the goal. The Manager or team lead assigns work to Workers. Workers submit results for acceptance. A human can join the conversation or resolve a pending decision.

## Services

- **Controller** manages resources and reconciles their desired state with running containers.
- **Matrix and Tuwunel** carry room events and messages.
- **Higress** routes model and MCP requests and applies access policies.
- **Object storage** holds workspaces, shared material and task files.

## Deployment

For a single machine use [local containers](/docs/en/deploy/local/). On [Kubernetes](/docs/en/deploy/kubernetes/), the operator manages resources from the chart and custom resources.
