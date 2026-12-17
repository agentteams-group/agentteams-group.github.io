---
layout: ../../../../layouts/DocsLayout.astro
description: "Local uninstallation removes the instance’s containers, network, data volumes, environment file and workspace. Stopping the containers instead preserves data and configuration during temporary downtime."
---

Local uninstallation removes the instance’s containers, network, data volumes, environment file and workspace. Stopping the containers instead preserves data and configuration during temporary downtime.

## Confirm scope

Check the instance prefix, mounts and volumes. Verify a [restorable backup](/docs/en/operations/backup/). Use the original deployment account and configuration.

## Remove the installation

When ready to remove the local instance, use the Bash command below. On Windows, save the website PowerShell script as install.ps1 and run `.\install.ps1 uninstall`.

```bash
bash <(curl -fsSL https://agentteams.cloud/install.sh) uninstall
```

For Kubernetes use Helm with the correct release and namespace. Inventory retained PVCs and shared CRDs separately to protect other installations.

## Check resources outside the installation

- On shared hosts, match the prefix, port and mounts. Identify other readers of shared directories.
- For external databases, object storage and chat services, confirm retention with their owners. Local removal alone cannot verify external deletion.
- Have an administrator revoke dedicated credentials after confirming no other consumers. Migrate shared credentials first.

After removal, compare `docker ps -a` and `docker volume ls` with your inventory. Check only the intended resources and retain the tested backup.
