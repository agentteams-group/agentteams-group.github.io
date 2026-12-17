---
layout: ../../../../layouts/DocsLayout.astro
description: "Access to models and tools depends on service connectivity, agent grants and upstream permissions. Request timestamps, provider names and status codes help distinguish connection failures, denied access and rate limits."
---

Access to models and tools depends on service connectivity, agent grants and upstream permissions. Request timestamps, provider names and status codes help distinguish connection failures, denied access and rate limits.

## Model request fails

For 401 check credentials, region and whitespace. For 403 check grants. For 429 check quotas and rate limits. For missing endpoints check the base URL, model ID and protocol. Retest with the same agent.

## Tool missing or denied

Check that the MCP server lists tools and the member has access. If only one call fails, inspect resource scope, upstream permissions and pending approval cards.

## Why a successful admin check can coexist with agent failures

Choose a working agent for comparison. Ask both agents the same short question, then request the same approved test resource.

| Result | Investigate |
| --- | --- |
| One cannot answer the short question | Provider binding, model ID and protocol |
| Both chat but only one sees the tool | Tool assignment, runtime loading and effective settings |
| Tool works except on one repository | Upstream account scope, organization grant and path |

Change one setting at a time. Keep the first error and the new request time. Compare actual responses in tracing before considering a broader grant.
