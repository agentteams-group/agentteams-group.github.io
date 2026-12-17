---
layout: ../../../../layouts/DocsLayout.astro
description: "Matrix hosts team conversations in AgentTeams. Runtimes with DingTalk support can also connect to DingTalk groups through a bot."
---

Matrix hosts team conversations in AgentTeams. Runtimes with DingTalk support can also connect to DingTalk groups through a bot.

## Matrix

Use the printed homeserver address as a custom server in a compatible client. Sign in, accept a room invitation and confirm a message reaches another device.

## DingTalk

For OpenClaw, prepare a DingTalk bot application, then follow the [plugin guide](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/integrations/dingtalk.md) to configure credentials, routing and persistence. Test delivery and mentions in a trial group.

## Check the full message path

Use a timestamped message in a test room. Confirm it appears on both sides. Mention one agent and ask it to repeat the text. Try a quoted reply and check which conversation receives it.

- If both sides see the message but the agent is silent, check mentions, membership and runtime support.
- If a bot receives messages but cannot reply, check send permissions, destination and channel logs.
- If it breaks after restart, check persistence of settings and credentials.

Verify identities and access on each channel separately. History is not necessarily shared between applications.
