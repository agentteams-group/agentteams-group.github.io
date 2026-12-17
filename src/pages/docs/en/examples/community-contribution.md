---
layout: ../../../../layouts/DocsLayout.astro
description: "A community issue fix starts with reproducing the defect and checking related pull requests. This example describes how the development squad divides implementation and independent testing, and what each role delivers."
---

A community issue fix starts with reproducing the defect and checking related pull requests. This example describes how the development squad divides implementation and independent testing, and what each role delivers.

## Prepare the squad

[Deploy the development squad](/docs/en/examples/development-squad/) and check repository read access. Inspect the roles in the [manifest](/examples/development-squad/manifest.json).

## Check the issue and pull requests

Provide the full URL. Ask the lead to check the issue body, comments, ownership, contribution guidance and current code. Include timeline links, cross-references and open, draft, merged and closed pull requests. Record the time and scope of the search.

- For a reproducible bug without a known fix, decide whether to proceed.
- If a contributor has claimed it, check their progress.
- If access, pagination or reproduction is incomplete, obtain the missing evidence first.

## Implement and verify

The analyst documents the reproduction and acceptance criteria. The developer prepares a minimal patch while the tester designs regression cases. Verify the exact delivered revision. Request independent review explicitly if needed. The lead checks the patch, report and revision after each change.

## Send a brief

> Check this issue (replace with its URL), ownership and related PRs. Send evidence and wait for confirmation before starting. Once confirmed, document acceptance criteria, develop and design tests in parallel, then deliver a local patch, test report and draft PR description.

For remote delivery, specify the repository, branch and authorized PR state. Require a test report for the exact remote commit. Decide separately on merging and posting public comments.
