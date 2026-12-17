---
layout: ../../../../layouts/DocsLayout.astro
description: "AgentTeams uses separate paths for trace collection and retrieval. The OpenTelemetry Collector exports traces to Langfuse, and Dashboard queries the project to display them."
---

AgentTeams uses separate paths for trace collection and retrieval. The OpenTelemetry Collector exports traces to Langfuse, and Dashboard queries the project to display them.

## Set up export and queries

Open observability settings in Tracing as administrator. Enter the OTLP/HTTP collection endpoint and Langfuse project details. Decide whether to capture input and output content. Test and save. Verify the Collector destination when switching query backends.

## Verify with a real request

Apply the settings to supported idle Workers and wait for recreation. Send a distinctive test message. Search by member and time. For an empty result, inspect the Worker environment, Collector export and project permissions in that order.

## Identify the missing segment

| Checkpoint | Evidence | If absent |
| --- | --- | --- |
| Agent | Test request runs | Agent state, effective configuration and runtime support |
| Collector | Ingestion and export in the test window | Endpoint, network, protocol and export errors |
| Backend | Trace visible in the intended project | Project, time range and query grants |
| Dashboard | Agent record expands | Workspace, filters and query connection |

Use non-sensitive samples to verify timing metadata. Before capturing content, decide who can query it, how long it stays and how private material is handled. See [reading a trace](/docs/en/guide/observability/tracing/).
