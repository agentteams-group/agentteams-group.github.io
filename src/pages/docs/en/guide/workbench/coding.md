---
layout: ../../../../../layouts/DocsLayout.astro
description: "Workbench → Coding records the status, output and logs of coding tools. Reviewers can compare the revision under test with the code change and verify which tests ran."
---

Workbench → Coding records the status, output and logs of coding tools. Reviewers can compare the revision under test with the code change and verify which tests ran.

## Runs and revisions

A **run** records one execution of a coding tool. A task can involve several runs. A **commit hash** identifies the code revision, so match the run to the revision when reviewing tests.

## Inspect a run

Locate the run by member and time. Review status, output and raw logs. For tests, verify the working directory, cases executed and exit status. Request a report if output was truncated.

## Verify delivery

Compare the tested commit with the current pull request head. Request fresh checks if the implementation changed. This view is read-only. Ask the task lead to schedule another run.

## Interpret a successful run

Suppose a developer reports a passing test for clipped titles on mobile. Read the execution record in this order.

1. **Revision.** Identify the commit containing the fix. Ask for a rerun if the record predates it.
2. **Coverage.** Check files selected and tests executed. A formatter alone leaves long titles on narrow screens untested.
3. **Outcome.** Read the final counts for passed, skipped or missing tests and check for early exits. A few passing lines do not establish that the run finished.

## Request reproducible evidence

> Check the same long title on the latest PR commit at 375 pixels and at desktop width. Include the commit, command, number of tests run and result at each width. Mention any browser startup failure separately.

## Frequently asked questions

### Does a successful run mean the PR was merged?

Success describes the recorded run. Check reviews, required checks and merge status on the pull request in the repository.

### Why does a task have no coding record?

Confirm the agent and time window, then check whether the task used a coding tool that reports runs. Look in the original conversation for planning and discussion.
