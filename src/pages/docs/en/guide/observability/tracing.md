---
layout: ../../../../../layouts/DocsLayout.astro
description: "Tracing records the duration and status of model requests and tool calls. The call hierarchy in Observability → Tracing shows where delays, failures and retries occur."
---

Tracing records the duration and status of model requests and tool calls. The call hierarchy in Observability → Tracing shows where delays, failures and retries occur.

## Traces and spans

A **trace** groups related calls. A **span** records the timing and status of one operation, such as a model request or tool call. Expand a parent span to see the operations inside it.

## Find a trace

Record the time and agent. Search the matching window and expand the model and tool spans in a trace. Compare durations, status and retries to locate the slowest step.

## Understand missing content

If only metadata appears, check content capture and what the provider returned. For missing traces, verify the [collector, query backend and Worker configuration](/docs/en/integrations/telemetry/).

## Read a 12-second trace

Consider this example. A user asks what information an issue lacks. The agent selects a tool, reads the issue and summarizes it.

| Interval | Operation | Inspect |
| --- | --- | --- |
| 0–2 s | Initial model call | Did it select the intended tool? |
| 2–10 s | Fetch issue | Upstream latency, failures and retries |
| 10–12 s | Final model call | Did the answer include the required fields? |

Start with the eight-second tool span. If one attempt timed out before a second succeeded, separate time lost waiting from the successful read. Parent spans include children and overlapping spans cannot simply be added.

## Compare a fast run with a slow one

Find a successful request from the same agent with a similar input size. Compare model, tool, attempts and slowest segment. Share the trace ID, time and affected span. Remove credentials and personal data from any excerpts.

## Frequently asked questions

### Why do the span durations add up to more than the total?

Parent spans can include child durations, and calls can overlap. Compare start and end times to identify the operation that delayed completion.

### Why is one agent missing from traces?

Send that agent a new message and note the time. Check its runtime, collection settings and export endpoint, then search the matching time window.
