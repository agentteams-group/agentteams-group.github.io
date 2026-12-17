---
layout: ../../../../layouts/DocsLayout.astro
description: "Dashboard can run as a standalone web interface for an existing local AgentTeams installation. For a new workspace, the full installation includes Dashboard."
---

Dashboard can run as a standalone web interface for an existing local AgentTeams installation. For a new workspace, the [full installation](/docs/en/quickstart/#prepare-the-host) includes Dashboard.

## Inspect the host

Run `docker ps` on the host and check for an existing Dashboard and Controller. Confirm the network with `docker network inspect agentteams-net`. Substitute podman if applicable.

## Start Dashboard

```bash
curl -fsSL https://agentteams.cloud/agentteams-dashboard.sh | bash
```

Check the detected Controller, Matrix address and port against the instance you intend to use. The standalone script binds locally by default.

## Verify both connections

Sign in at the printed address. Find a known agent under Members & teams, then send a test message in Assistant. If management works but chat fails, check [connection settings](/docs/en/guide/settings/connection/). See the [Dashboard deployment guide](https://github.com/agentteams-group/agentteams-dashboard) for remote backends.
