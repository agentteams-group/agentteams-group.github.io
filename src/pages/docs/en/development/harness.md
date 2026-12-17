---
layout: ../../../../layouts/DocsLayout.astro
description: "A runtime adapter connects native agent sessions to Matrix messages and the shared task protocol. A new runtime needs a container image and a defined set of supported roles, message types and model protocols."
---

A runtime adapter connects native agent sessions to Matrix messages and the shared task protocol. A new runtime needs a container image and a defined set of supported roles, message types and model protocols.

## Implement the adapter

Load runtime configuration and workspace data. Isolate sessions by room. Feed Matrix events to the runtime and return replies, tool state and files to the originating room. Implement shared task operations and persist recovery progress.

## Verify the integration

Pin images and revisions. Exercise direct messages, groups, files, approvals, restart recovery, duplicate events and cross-runtime handoffs. Record source events, task state and observed deliveries. [Integration contract](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/design/harness-integration-guide.md)

## Check context using two test rooms

Join one test agent to two rooms. Set the sample name to Pine in room A and Ocean in room B. Ask for the name in each. Check both content and destination. Repeat after restarting the test agent.

Record room, event and runtime session identifiers for each input. For duplicate replies after restart, compare processed events with the recovery cursor. For attachment failures, compare the original reference with the file accessible in the workspace.
