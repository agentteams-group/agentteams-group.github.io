---
layout: ../../../../layouts/DocsLayout.astro
description: "On Windows, AgentTeams runs in Linux containers with Docker Desktop. PowerShell 7 is recommended for the installer."
---

On Windows, AgentTeams runs in Linux containers with Docker Desktop. PowerShell 7 is recommended for the installer.

## Prepare Docker Desktop

Start Docker Desktop and run `docker info --format '{{.OSType}}'` in PowerShell. Expect `linux`. If the engine is unavailable, check the WSL 2 backend and wait for startup.

## Install and sign in

Open PowerShell in your user directory and run the command below. For custom settings, save the script first and run `.\install.ps1 -Manual`.

```powershell
iwr -UseBasicParsing https://agentteams.cloud/install.ps1 | iex
```

Save the account, password and URL from the terminal. Open the URL manually if necessary. Check `docker ps -a` for exited containers and see [setup troubleshooting](/docs/en/faq/setup/).

## Check the port from PowerShell

Replace the example port with the one printed by the installer.

```powershell
docker context show
docker ps -a
Test-NetConnection -ComputerName 127.0.0.1 -Port 13000
```

- If `TcpTestSucceeded` is `False`, check the container and port mapping. After restarting Docker Desktop, wait for both engine and service readiness.
- If the port is reachable but sign-in fails, check the URL, admin account and installation. The test verifies transport only.

If you previously used WSL, compare both terminals’ container lists and configuration paths. They may share an engine while using different home directories. Upgrade from the original environment.
