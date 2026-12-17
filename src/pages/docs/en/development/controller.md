---
layout: ../../../../layouts/DocsLayout.astro
description: "The Controller manages the lifecycle of agents and teams and reconciles their running state with the requested configuration. TeamHarness coordinates dispatch, submission, acceptance and subsequent scheduling."
---

The Controller manages the lifecycle of agents and teams and reconciles their running state with the requested configuration. TeamHarness coordinates dispatch, submission, acceptance and subsequent scheduling.

## From request to readiness

Dashboard or agt submits a resource. The Controller validates identity, stores desired state and coordinates accounts, storage, gateway access and containers. After creation, check runtime readiness and the first message.

## From assignment to acceptance

The lead defines dependencies and assignees. Members submit results for acceptance. A downstream step starts once its prerequisites are met. Correlate task, execution and submission IDs to check retries for duplicate effects. [TeamHarness contracts](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/design/teamharness/boundary-and-contracts.md)

## Investigate duplicate submissions

In an isolated environment, capture the parent task, execution step and submission IDs. Then distinguish three cases.

| Observation | Inspect first |
| --- | --- |
| One submission appears twice | Response count and client merge or refresh logic |
| Two submissions from one execution | Retry timing, request identity and deduplication |
| Two executions of one step | Rework, reassignment or scheduler recovery |

Test both the normal and retry paths. Check submission counts, downstream dispatches and user-visible results for each.
