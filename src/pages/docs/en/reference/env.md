---
layout: ../../../../layouts/DocsLayout.astro
description: "The local Bash installer uses environment variables for image versions, instance prefixes, workspace paths and service ports. The saved environment file and running containers show the settings for an existing installation."
---

The local Bash installer uses environment variables for image versions, instance prefixes, workspace paths and service ports. The saved environment file and running containers show the settings for an existing installation.

## Version and instance

- `AGENTTEAMS_VERSION` selects the image version.
- `AGENTTEAMS_RESOURCE_PREFIX` distinguishes instances. Allocate distinct ports and data paths too.
- `AGENTTEAMS_ENV_FILE` selects the configuration file.
- `AGENTTEAMS_WORKSPACE_DIR` sets the Manager workspace.

## Services and ports

- `AGENTTEAMS_PORT_GATEWAY` defaults to 18080.
- `AGENTTEAMS_PORT_DASHBOARD` defaults to 13000.
- `AGENTTEAMS_PORT_ELEMENT_WEB` defaults to 18088.
- `AGENTTEAMS_MANAGER_RUNTIME` and `AGENTTEAMS_DEFAULT_WORKER_RUNTIME` select defaults for the Manager and new Workers.

## Inspect only the settings you need

Before upgrading, check the instance prefix and ports. Use the actual configuration path and select only the required fields to keep credentials out of reports.

```bash
grep -E '^AGENTTEAMS_(RESOURCE_PREFIX|PORT_DASHBOARD|PORT_GATEWAY|MANAGER_RUNTIME)=' ~/agentteams-manager.env
docker ps --format '{{.Names}} {{.Image}} {{.Ports}}'
```

The first command shows explicitly saved values. The second shows running ports and images. For missing fields, check defaults in the matching installer. If results disagree, verify container start time, configuration path and instance before applying changes.
