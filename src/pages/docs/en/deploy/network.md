---
layout: ../../../../layouts/DocsLayout.astro
description: "Workspaces can be reached over a local network, through Cloudflare Tunnel or through a Kubernetes gateway. This guide covers network requirements, endpoint configuration and connection checks for each option."
---

Workspaces can be reached over a local network, through Cloudflare Tunnel or through a Kubernetes gateway. This guide covers network requirements, endpoint configuration and connection checks for each option.

## Local network

Reserve a stable address for the host, for example `192.168.1.20`. Make sure devices can reach each other. Guest Wi-Fi may isolate clients. Each device’s localhost points to itself.

Before running the installer, enable the unified gateway and select an available port. Restrict access to the trusted network. On macOS and Linux, use the following commands.

```bash
export AGENTTEAMS_UNIFIED_ENTRY=1
export AGENTTEAMS_LOCAL_ONLY=0
export AGENTTEAMS_PORT_HTTPS=8443
```

On Windows, set these variables in PowerShell before running the [Windows installer](/docs/en/deploy/windows/). For an existing installation, run the upgrade from the original environment and keep the data directory. External access also exposes the original HTTP port. Configure the firewall first or keep `AGENTTEAMS_LOCAL_ONLY=1` for local testing.

```powershell
$env:AGENTTEAMS_UNIFIED_ENTRY = "1"
$env:AGENTTEAMS_LOCAL_ONLY = "0"
$env:AGENTTEAMS_PORT_HTTPS = "8443"
```

IP certificates and QR setup require matching components. If available, open Settings → Connection on the host, enter its LAN IP and configure a certificate covering that IP. Verify the certificate fingerprint on each client. Otherwise use an existing trusted HTTPS gateway.

Open `https://192.168.1.20:8443/dashboard/` in a browser. Use `https://192.168.1.20:8443` in the app. A QR code fills the address only. Recheck the certificate when the host IP changes.

## Cloudflare Tunnel

Keep the service bound locally and verify the connector can reach the unified gateway. For a public hostname, define who may access it in [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/) before publishing the route.

Use the [tunnel setup guide](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/). Route the entire hostname to the local gateway, for example `http://127.0.0.1:18080` on the same machine. Check that unauthorized access is blocked, then sign in from another network. If a browser challenge prevents native login, use private networking.

## Kubernetes

Point DNS at a restricted gateway. Configure a matching TLS certificate and forward the root path to `higress-gateway:80`, preserving the host, paths and long-lived connections. Set `gateway.publicURL` to the HTTPS origin. For a separately deployed Dashboard, enable `unifiedEntry.enabled` and set `unifiedEntry.dashboardURL` to the actual service URL.

Verify `/_matrix/client/versions` returns JSON, then sign in and exchange messages from both clients. See [Kubernetes deployment](/docs/en/deploy/kubernetes/).
