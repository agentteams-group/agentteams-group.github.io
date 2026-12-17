---
layout: ../../../../layouts/DocsLayout.astro
description: "Higress provides a shared gateway for model services and MCP tools. With a Nacos registry configured, administrators can also browse and distribute shared skills from the skill library."
---

Higress provides a shared gateway for model services and MCP tools. With a Nacos registry configured, administrators can also browse and distribute shared skills from the skill library.

## Check gateway routes

Test the provider in Dashboard. Grant one agent access and verify the model or tool reached by an actual call. See the [gateway API](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/higress-gateway-api.md).

## Use registry skills

Configure the registry address, namespace and credentials. Inspect Nacos entries in Skills, check version and dependencies, then assign one to a trial Worker. For an empty catalog check namespace and read access.

## Trace a request across the gateway

Send a short chat request and run a read-only tool with a test agent. Match agent, time and target connection, then inspect the two paths independently.

- If the model works but tools fail, check the MCP endpoint, inventory and grants.
- If one agent fails on a shared model, compare provider bindings and access.
- If a listed Nacos skill reports missing files, inspect the distributed package and relative paths. Catalog visibility verifies discovery only.

Repeat the original request with the same identity after the change.
