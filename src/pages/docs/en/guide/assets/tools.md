---
layout: ../../../../../layouts/DocsLayout.astro
description: "Agents call external services through the Model Context Protocol (MCP). Asset center → Tools manages service connections, tool discovery and agent access."
---

Agents call external services through the Model Context Protocol (MCP). Asset center → Tools manages service connections, tool discovery and agent access.

## MCP servers and tool calls

An **MCP server** can expose several **tools**, each representing an operation. A **call** supplies the arguments for one request, such as a repository and issue number.

## Connect the service

Choose the matching transport and enter the full service URL and name. Use the credential field or a supported secure input card for secrets. Test the connection and inspect the returned tool list.

## Grant and verify

Associate the tool with the target member and test a read-only operation such as fetching an issue title. For a 403, check the member grant and repository permissions. Resolve any per-call approval on the original card.

## Test the whole path with a read

Pick a test repository and a known issue number. Confirm that a read tool is available and have the intended agent call it.

> Read issue 42 in the specified repository. Return its title, state and original link. Read only this issue. Don’t comment or edit labels. Tell me where the call failed if it didn’t work.

| Observation | Next action |
| --- | --- |
| No tools appear in the connection test | Check endpoint, protocol and authentication |
| Admin lists tools but the agent cannot | Check the assigned agent and its effective tool list |
| Tool is visible but the read fails | Check repository, number, upstream identity and resource scope |
| Content returned | Compare title and link with the source before considering further grants |

Evaluate comment or branch changes separately after a successful read. Keep keys out of messages and logs.

## Frequently asked questions

### Does a skill with reading instructions provide access?

A [skill](/docs/en/guide/assets/skills/) describes a procedure. If it calls an MCP tool, connect that service and grant access to the agent that runs the procedure.

### Why can an agent read only one of two repositories?

Compare the repository names, tool connections and upstream account permissions. Try the same read-only operation on the intended repository.
