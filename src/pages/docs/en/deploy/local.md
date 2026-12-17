---
layout: ../../../../layouts/DocsLayout.astro
description: "This guide covers container setup, version selection and service verification for a local AgentTeams installation on macOS or Linux. Docker or Podman must be running on the host."
---

This guide covers container setup, version selection and service verification for a local AgentTeams installation on macOS or Linux. Docker or Podman must be running on the host.

## Check the host

Run `docker info` or `podman info` and check for server details. Allow at least 4 GB of memory and check the Dashboard and gateway ports.

## Choose an installation mode

For defaults, follow the [quickstart](/docs/en/quickstart/). To select a version, run this in Bash. Add `--manual` to choose the provider, model and runtime interactively.

```bash
bash <(curl -fsSL https://agentteams.cloud/install.sh) -v 1.2.9
```

## Check the services

Inspect the port mappings in `docker ps`, sign into the printed Dashboard URL and test the model in Assistant. On a repeat run, verify which existing deployment the installer detected.

## Verify containers and ports

```bash
docker context show
docker ps -a --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'
```

Check the Docker context against the intended host. In a mapping such as `13000->`, the published host port is 13000. Use the number on the left if it differs. If you see only internal ports, check whether a unified entry point handles forwarding.

## Connect a second device

Sign in locally, send a timestamped message and refresh. Open the host’s LAN address on the phone and find the same conversation using the same account. If history is missing, check workspace and identity before investigating [network access](/docs/en/deploy/network/). The phone needs no server installation.
