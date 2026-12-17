---
layout: ../../../../../layouts/DocsLayout.astro
description: "The task board shows progress, ownership, dependencies and review status across a team’s work. Workbench → Task board provides access to submissions and pending decisions for individual steps."
---

The task board shows progress, ownership, dependencies and review status across a team’s work. Workbench → Task board provides access to submissions and pending decisions for individual steps.

## Tasks, steps and submissions

A **task** defines the outcome, such as publishing an announcement. A **step** is an assignable unit of work, such as drafting or proofreading. A **submission** is a result sent for review. One step may have several submissions.

## Create and assign

Send the lead a goal, inputs, deliverables and acceptance criteria. Ask it to create the task. Open the result and check each assignee. If it is missing, check team filters and access.

[![Example task board, open for full size](/images/dashboard-tour/tasks.webp)](/images/dashboard-tour/tasks-hd.webp)

## Read dependencies

After analysis, implementation and test design can proceed together. Test execution waits for both. Trace a waiting step upstream and inspect submissions, acceptance and pending decisions.

## Pause, resume or replan

When scope changes, pause scheduling in project details where available. Inspect running steps, agree on a revised plan with the lead and resume. See [rework](/docs/en/guide/workbench/rework/) for accepted results.

## Read a debate workflow

After [your first debate](/docs/en/quickstart/task/), select `debate-cup` on the board and open the parent task. Compare four views of the same run.

| Question | Where to look | What to check |
| --- | --- | --- |
| Who goes first? | Workflow graph | Trace connections from the affirmative opening |
| Why is nobody speaking? | Next steps | Distinguish steps with satisfied dependencies from those already dispatched |
| Why three assignments each? | Task distribution | Both speakers have three turns. Only one speaks at a time |
| What did the opposition say? | Task details | Compare the first challenge with the affirmative’s second submission |

## Find the first blocked step

Suppose the second affirmative speech hasn’t started. Check the first opposition turn, then the opening statement. If either is pending review, ask the lead to review that submission. Once both pass, check readiness, assignment and whether the project is paused. Dispatching a second copy can produce answers based on different context.

**If the plan changes**, record why you paused and check work already in progress. Pausing stops new dispatches. Calls already started can finish. Preserve IDs still used by dependencies and check assignees before replanning. If an active step prevents a change, refresh and wait for it to finish. On resume, check the first eligible step.

## Frequently asked questions

### Why is the task still active after a submission?

Check the review status on the step. The submission may need [human approval](/docs/en/guide/workbench/review/), or later steps may still need to use its output.

### Where is the final file?

Open [Artifacts](/docs/en/guide/workbench/artifacts/), find the delivery step and match the file to the accepted submission. Check for a newer revision after rework.
