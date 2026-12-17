---
layout: ../../../../../layouts/DocsLayout.astro
description: "Audit records identify when a change occurred, who initiated it, the affected resource and the outcome. Authorized administrators can review model and permission changes in Observability → Audit."
---

Audit records identify when a change occurred, who initiated it, the affected resource and the outcome. Authorized administrators can review model and permission changes in Observability → Audit.

## Events and current state

An **audit event** records an action at a point in time. **Current state** reflects later changes as well. Compare recent successful events with the resource details.

## Reconstruct a change

Start before the incident. Match the actor, affected resource, action and outcome. Order successful and failed attempts chronologically.

## Confirm the effect

For a model switch, compare the audit event with the member’s current configuration and the model in the next trace. Share only the evidence required for diagnosis.

## Reconstruct a change from three events

Suppose someone notices the debate host using a different model. Match the team and agent, then align timestamps to one time zone. Consider these example events.

| Time | Record | Interpretation |
| --- | --- | --- |
| 14:01 | Switch to B failed | A change was attempted |
| 14:06 | Switch to B succeeded | The change was accepted at that time |
| 14:10 | A new trace uses B | This request actually used B |

The last observation comes from tracing. With audit records alone, report only the configuration change. Check for later edits before deciding whether to restore an earlier value.

## Frequently asked questions

### Where do I check which model answered a message?

Find the actual call in [Tracing](/docs/en/guide/observability/tracing/). To investigate why the model changed, look for earlier configuration events in the audit log.

### Does a recorded change mean the update succeeded?

Check the event outcome for a failed attempt. If the resource was edited again, open its details to verify the effective value.
