---
layout: ../../../../layouts/DocsLayout.astro
description: "The website, Dashboard and Core each have a separate development setup. The website runs locally, Dashboard can connect to an existing test workspace, and the Core CLI can be built and tested on its own."
---

The website, Dashboard and Core each have a separate development setup. The website runs locally, Dashboard can connect to an existing test workspace, and the Core CLI can be built and tested on its own.

## Preview a documentation change

Install Git and Node.js 24. Use the repository lockfile for the initial install.

```bash
git clone https://github.com/agentteams-group/agentteams-group.github.io.git
cd agentteams-group.github.io
node --version
npm ci
npm run dev
```

Open the address printed in the terminal, normally `http://localhost:4321/docs/`. Edit a sentence in `src/pages/docs/index.md` and save. Its English counterpart is `src/pages/docs/en/index.md`. Register new pages with both labels and the route in `src/lib/docs.ts`.

Stop the server with Ctrl+C. Run `npm run check`, `npm test` and `npm run build`. The static build checks links and fragments. If a fragment is missing, look at the referring page in the error and check whether the destination heading changed.

## Connect Dashboard to a test workspace

Use Node.js 22 or newer. Have a test instance you can sign in to, or [install one locally](/docs/en/quickstart/). Reuse it while you iterate on the UI.

```bash
git clone https://github.com/agentteams-group/agentteams-dashboard.git
cd agentteams-dashboard
npm ci --no-audit --no-fund --legacy-peer-deps
cp .env.example .env
```

Copy the example only on first setup. Edit the local `.env` and compare these settings with your deployment.

| Variable | Value |
| --- | --- |
| `AGENTTEAMS_CONTROLLER_URL` | Controller endpoint reachable by the dev server for team and task data |
| `NEXT_PUBLIC_MATRIX_API_URL` | Matrix endpoint for chat. Omit the Dashboard UI path |
| `MATRIX_HOMESERVER_ALLOWLIST` | For private networks, list trusted Matrix hostnames separated by commas |

```bash
npm run dev
```

The first launch prepares preview and speech assets. Open `http://localhost:3000`. View a team and send a message with a test account. If the roster loads but chat fails, check Matrix. If the board is empty but chat works, check the Controller connection and team access. Container service names may not resolve on the host.

## Run a Core command without starting a server

Use the Go toolchain specified in `agentteams-controller/go.mod`. The commands download dependencies, run CLI tests and print help from the local binary.

```bash
git clone --recurse-submodules https://github.com/agentscope-ai/AgentTeams.git
cd AgentTeams/agentteams-controller
go test ./cmd/agt
go build -o ./agt ./cmd/agt
./agt task --help
```

The task command list confirms you ran the locally built CLI. For a container deployment, return to the repository root and follow [Core image builds](/docs/en/development/build/). For the native clients, use the [platform build guide](/docs/en/deploy/build-clients/).
