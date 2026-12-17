---
layout: ../../../../layouts/DocsLayout.astro
description: "The agt command-line tool manages resources and queries runtime status through the Controller API. These read-only examples require a configured Controller endpoint and valid credentials."
---

The `agt` command-line tool manages resources and queries runtime status through the Controller API. These read-only examples require a configured Controller endpoint and valid credentials.

## Resources and projects

```bash
agt get workers
agt get worker writer
agt get teams
agt get projects
```

List resources first and substitute a real name. For the default local Manager container run `docker exec agentteams-manager agt get workers`.

## Help and diagnostics

```bash
agt --help
agt task --help
agt monitoring --search writer -o json
agt logs worker writer --since 15m --tail 100
```

Relevant variables include `AGENTTEAMS_CONTROLLER_URL` and `AGENTTEAMS_AUTH_TOKEN_FILE`. Commands depend on the bundled CLI and your permissions.

## Find a silent debater locally

For a default container installation, list agents first. Substitute the actual name for `debate-cup-con`. Run these commands on the Docker host.

```bash
docker exec agentteams-manager agt get workers
docker exec agentteams-manager agt get worker debate-cup-con
docker exec agentteams-manager agt logs worker debate-cup-con --since 15m --tail 100
```

If the name is missing, check the instance and deployment progress. If the agent exists but logs omit this turn, compare message time, assignment and log window. For installations with a custom prefix, copy the container name from `docker ps`.
