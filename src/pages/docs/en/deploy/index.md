---
layout: ../../../../layouts/DocsLayout.astro
description: "AgentTeams runs in containers on a local host or on a Kubernetes cluster using Helm. The choice depends on availability, network access and data management requirements."
---

AgentTeams runs in containers on a local host or on a Kubernetes cluster using Helm. The choice depends on availability, network access and data management requirements.

## Pick an installation

- Already have an account? [Connect a client](/docs/en/deploy/clients/).
- For local containers, use [macOS or Linux](/docs/en/deploy/local/) or [Windows](/docs/en/deploy/windows/).
- For shared storage, hostnames and resources on a cluster, use [Helm](/docs/en/deploy/kubernetes/).
- If you only need a management UI, [add Dashboard](/docs/en/deploy/dashboard/).

## Plan access

Keep the loopback address for a single computer. Verify sign-in and chat locally before you [connect other devices](/docs/en/deploy/network/). That isolates networking issues from installation failures.

## Decide where the workspace should live

1. **Must the service stay online?** A sleeping laptop may be unreachable. Use a maintained, always-on host for ongoing teamwork.
2. **Who connects?** Verify local access first. For a phone, try the same entry point in its browser. Remote members need a stable domain and protected connection.
3. **Who manages data?** Record where settings, chats and files live and assign a backup owner. Test a sample restore before migrating.

To add a phone to an existing team, [connect to its workspace](/docs/en/deploy/clients/). A second independent installation has separate accounts and data.
