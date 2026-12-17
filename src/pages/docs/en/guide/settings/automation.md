---
layout: ../../../../../layouts/DocsLayout.astro
description: "Automation organizes recurring work into ordered steps with execution conditions. Settings → Administration → Automation lets administrators configure workflows, run trials and inspect results."
---

Automation organizes recurring work into ordered steps with execution conditions. Settings → Administration → Automation lets administrators configure workflows, run trials and inspect results.

## Workflows, steps and runs

A **workflow** defines the procedure. Each **step** takes input and produces a result for a later step. A **run** executes the workflow with specific data and lets you inspect the resulting output.

## Prepare a trial

Open automation and select a template or create a workflow. Define inputs, owners, outputs and stop conditions. For a weekly report, summarize new issues and route missing data to a person.

## Review and publish

Run a trial. Check inputs, outputs and iteration count. Verify agents, models and grants before publishing. If a change causes failures, examine earlier versions and use rollback where available.

## Try three inputs before publishing

Start with a read-only digest for human review. Collect issue numbers and titles, deduplicate by number in a single repository, then list categories and missing information. Use samples and keep delivery to the team room off.

| Input | Expected output | Watch for |
| --- | --- | --- |
| No new issues | Report no additions and finish | Repeating an empty query |
| Same issue appears twice | One entry with its source link | Double counting |
| One title is missing | Keep the number and flag it for review | Dropping the record or inventing a title |

Find the first step that deviates from expectation. Change only that step and repeat all three cases. For flows with external delivery, check the destination before retrying.

## Frequently asked questions

### Do I need a workflow for status updates?

Use [proactive reminders](/docs/en/guide/assistant/proactive/) for updates. Choose automation when repeated work involves gathering, processing and delivering material.

### Why does a trial repeat the same step?

Check whether each iteration changes the condition being tested. Review empty results and the stopping rule, then verify the exit with a single input.
