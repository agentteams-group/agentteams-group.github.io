---
layout: ../../../../../layouts/DocsLayout.astro
description: "The monitoring panel reports CPU usage, memory consumption and container status for each component and agent. Sample timestamps help administrators compare workloads over the same period."
---

The monitoring panel reports CPU usage, memory consumption and container status for each component and agent. Sample timestamps help administrators compare workloads over the same period.

## Reading resource metrics

**CPU** measures processing load during a sample. **Memory** measures space in use. **Container status** tells you whether the environment is running. Compare samples from the same time period.

## Identify the affected member

Find the component or agent and check sample time, CPU, memory and container state. CPU at 100% corresponds to one core. Check the source when samples are missing.

## Correlate a request

Record the time and member name. Compare [logs](/docs/en/operations/diagnosis/) and [traces](/docs/en/guide/observability/tracing/) for that interval. A current sample covers only its timestamp. Check role and plugin state if the entry is missing.

## Investigate a slowdown

Note when the slow request happened. Compare active and idle agents on the same host. A compiler and an agent waiting for a model response can both be running while using very different amounts of CPU.

| Pattern | Next check |
| --- | --- |
| CPU rises during compilation and falls after | Compare duration with similar builds |
| Low CPU but slow replies | Compare time spent waiting for models and tools |
| Rising memory followed by a restart | Check the exit reason, memory limit and workload. Preserve logs from before the restart |

A single spike cannot establish a leak. Compare idle memory after repeated runs with similar input sizes and limits. Look for a rising baseline.

## Frequently asked questions

### Why can CPU exceed 100%?

The panel uses one core as the unit. A value near 150% represents about 1.5 cores in use on average during the interval.

### Why is an agent silent if its container is running?

Check message delivery, pending model requests and tool approvals. See [Unresponsive agents and tasks](/docs/en/faq/tasks/).
