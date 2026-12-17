---
layout: ../../../../layouts/DocsLayout.astro
description: "Logs capture service events, metrics track resource usage and traces show how a request ran. The time window, agent name and task ID connect these records during an investigation."
---

Logs capture service events, metrics track resource usage and traces show how a request ran. The time window, agent name and task ID connect these records during an investigation.

## Ask the Manager

> Inspect Controller and writer metrics, logs and available traces for the past 15 minutes. Identify the last stage reached by my message. Diagnose only.

## Query the Controller

Run these commands in an authorized Manager environment with agt. Replace writer with the actual member name.

```bash
agt monitoring
agt logs component controller --since 15m --tail 300
agt logs worker writer --since 15m --tail 100
```

Correlate message receipt, model request, tool execution and reply delivery. Distinguish unavailable data from an empty interval. Redact credentials and private content before sharing logs.

## Follow the last successful step

| Last confirmed fact | Next evidence |
| --- | --- |
| Message persists in the room | Event receipt and mention target |
| Agent received the event | Model request and authorization result |
| Model selected a tool | Pending approval and upstream response |
| Tool returned a result | Final model call and message delivery |

Compare with a successful request from the same agent and room. Record each retry’s start time and final status separately. If delivery failed after an external action, verify its outcome before repeating it.
