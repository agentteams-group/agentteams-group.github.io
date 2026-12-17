---
layout: ../../../../layouts/DocsLayout.astro
description: "An unanswered message and a stalled task can have different causes. This guide covers conversation connectivity, agent status, dependencies and pending reviews."
---

An unanswered message and a stalled task can have different causes. This guide covers conversation connectivity, agent status, dependencies and pending reviews.

## No reply

Check readiness, image pulls and group mentions. Test a direct message with the same member. Inspect the model and [runtime logs](/docs/en/operations/diagnosis/). A read receipt alone cannot confirm completion.

## A step is stuck

Look for unaccepted dependencies, pending decisions and paused work. Resolve open requests before reassigning work. For missing files on completed tasks, verify the [artifact record](/docs/en/guide/workbench/artifacts/) and actual download.

## Locate a stalled conversation

1. Reload the room. If the message disappears, check [chat connectivity](/docs/en/guide/settings/connection/). Otherwise verify the selected mention.
2. Try a short direct message to the same agent. For a room-specific failure, check membership, encryption support and the referenced message.
3. If other agents reply, focus on the affected runtime, model grants and latest error. If everyone fails, check shared services first.

## What to include in a support request

> At 10:20 local time in debate-cup, the first affirmative speech was submitted. The opposition hasn’t started but responds to direct messages. The project isn’t paused. Please check acceptance and the next assignment.

Add the time zone, parent task ID and redacted error. Keep passwords, tokens and environment files out of public reports.
