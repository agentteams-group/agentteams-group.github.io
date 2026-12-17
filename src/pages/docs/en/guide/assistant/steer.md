---
layout: ../../../../../layouts/DocsLayout.astro
description: "Mid-run instructions let users add context or revise a request while an agent is working. The runtime and the stage of execution determine whether the agent can apply the change in the current turn."
---

Mid-run instructions let users add context or revise a request while an agent is working. The runtime and the stage of execution determine whether the agent can apply the change in the current turn.

## Active runs and follow-up messages

A **run** starts when the assistant begins processing a request and ends when that execution finishes. A runtime that supports steering can pick up changes during the run. A message processed later becomes input to the next run.

## Refine the current run

> Keep the same source, time and agenda. Change the location to Room B and check it again before delivery.

Check whether the response incorporates the new condition. Support for live updates and attachments varies by runtime. Follow up after the current turn if needed.

## After submission

Give the lead the revision and acceptance criteria. For accepted steps, see [rework](/docs/en/guide/workbench/rework/).

## Choose when to intervene

| When you notice a problem | Action | Verification |
| --- | --- | --- |
| The agent is drafting | Add “Run for two weeks and keep the same owner” in the same chat | Check both facts in the draft |
| Another agent has the plan | Tell the lead which revision is obsolete and which work it affects | Inspect the downstream input |
| An external message was sent | Check delivery and decide whether to send a correction | Inspect what the recipient received |

A follow-up can steer ongoing work. It cannot undo a completed external action. To prevent new dispatches, check project controls on the [task board](/docs/en/guide/workbench/tasks/) and inspect active steps separately.

## Frequently asked questions

### How do I know the change took effect?

Check the changed field in the next response and the delivered file. Delivery of your message alone does not confirm that the assistant applied it.

### Who should I address in a busy team room?

For one draft, [mention its author](/docs/en/guide/my-teams/mention/). For a new deadline or several assignments, ask the team lead to coordinate.
