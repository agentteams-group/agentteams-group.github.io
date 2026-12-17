---
layout: ../../../../layouts/DocsLayout.astro
description: "Core can build the Controller image on its own or build and start a local test stack. This guide covers both workflows and shows how to verify which image is running."
---

Core can build the Controller image on its own or build and start a local test stack. This guide covers both workflows and shows how to verify which image is running.

## Clone and build

Install Git, Make, Docker and the Go toolchain specified by go.mod.

```bash
git clone --recurse-submodules https://github.com/agentscope-ai/AgentTeams.git
cd AgentTeams
make help
make build-agentteams-controller VERSION=local-dev
```

## Verify and contribute

Run `go test ./...` in `agentteams-controller`. Point an isolated deployment at the local image, check the actual image ID and exercise the affected flow. Include reproduction steps, scope, tests and gaps in your pull request. [Development guide](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/development.md)

## Run an isolated stack from source

For CLI changes, [run agt locally](/docs/en/contribute/local/). To observe the Controller creating agents, use a dedicated test machine and run the following from the repository root. Check for existing installations first and prepare a test model configuration.

```bash
docker ps -a
make install-embedded VERSION=local-dev
make wait-ready-embedded
```

This target builds a local embedded image, Manager and multiple Workers, then invokes the website installer noninteractively. It downloads dependencies and disables Matrix encryption for this setup. Keep it in an isolated development environment.

## Verify which image is running

```bash
docker image inspect agentteams/agentteams-embedded:local-dev --format '{{.Id}}'
docker inspect agentteams-controller --format '{{.Image}}'
```

With default container names, both lines should print the same image ID. If they differ, inspect the Docker context, install log and tag. Building the Controller image alone leaves a running embedded container unchanged. Sign in at the printed URL, create a test agent and check status and logs.

## Use a modified OpenClaw base

Set both the local name and the version. Setting only the version retains the remote registry.

```bash
make build-openclaw-base VERSION=local-dev
make build-manager build-worker VERSION=local-dev \
  OPENCLAW_BASE_IMAGE=agentteams/openclaw-base \
  OPENCLAW_BASE_VERSION=local-dev
```

> By default, `make test-quick` uninstalls and reinstalls the stack. Use the Go tests above on machines with existing workspaces and reserve integration tests for a separate environment.
