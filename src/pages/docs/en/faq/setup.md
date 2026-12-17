---
layout: ../../../../layouts/DocsLayout.astro
description: "Installation and sign-in problems can involve container startup, network access or authentication. The checks below are grouped by the stage where the failure occurs."
---

Installation and sign-in problems can involve container startup, network access or authentication. The checks below are grouped by the stage where the failure occurs.

## Dashboard will not open

Check the container engine and inspect `docker ps -a` for exit status and ports. Try the printed local address. If only a phone fails, check Wi-Fi isolation, listener and firewall. See [network setup](/docs/en/deploy/network/).

## Sign-in fails

Check the instance, account and password source. Native apps take the gateway root. For TLS errors inspect the hostname, certificate and device trust. Check user roles for missing menus after login.

## Start in the installation terminal

```bash
docker info
docker ps -a --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
```

| Observation | Next step |
| --- | --- |
| Client details without a working server | Start the engine and verify the active context |
| Container exited | Run `docker logs --tail 100 CONTAINER` for the last error |
| Container running but URL unreachable | Check published ports and open the printed URL from the host |
| Only the host can connect | Keep the working configuration and [check network access](/docs/en/deploy/network/) |

Keep the first error and container list. Name or port conflicts on retry can come from the first attempt. Identify existing data before cleanup.
