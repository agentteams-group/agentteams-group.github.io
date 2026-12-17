---
layout: ../../../../../layouts/DocsLayout.astro
description: "Dashboard retrieves team and task data from the Controller and exchanges messages through Matrix. Settings → Connection shows each service’s endpoint, connectivity and latency."
---

Dashboard retrieves team and task data from the Controller and exchanges messages through Matrix. Settings → Connection shows each service’s endpoint, connectivity and latency.

## Controller, Matrix and the unified endpoint

The **Controller** supplies team, task and configuration data. **Matrix** handles conversations and messages. A **unified endpoint** routes requests from one address to the appropriate service.

## Connection and backend

Inspect the URL, status and latency under Settings → Connection. Test it, refresh team data and send a message. When addresses are centrally managed, have an administrator check the selected instance under Backends.

## Client configuration

Stateless mode exposes client settings. Native apps use the host’s address. QR setup requires compatible preview components. See [network access](/docs/en/deploy/network/).

## Use working features to isolate the issue

Use one account and workspace for both checks. Refresh team details and look for a recent change. Send a timestamped message to Assistant and check that it remains after reload.

| Observation | Next step |
| --- | --- |
| Team refresh works but sending fails | Check Matrix sign-in, homeserver and room membership |
| Chat works but team refresh fails | Check Controller endpoint, selected instance and permissions |
| Message persists but the agent is silent | Check agent status and [model settings](/docs/en/guide/assets/models/) |
| Only the phone fails | Open the entry URL on the phone and check the LAN address, certificate and network isolation |

Change one address at a time and record the previous value. Keep chat and team data on the same workspace.

## Frequently asked questions

### Why does the same address work on my computer but fail on my phone?

On the phone, localhost points to the phone itself. Use a reachable address for the deployment host and check network isolation and ports.

### What if the board loads but chat fails?

Check Matrix connectivity and test an existing conversation with the same account. If only one room fails, check room membership.
