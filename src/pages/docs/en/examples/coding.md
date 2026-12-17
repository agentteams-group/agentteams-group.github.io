---
layout: ../../../../layouts/DocsLayout.astro
description: "Development and test design can proceed in parallel from a shared specification. A date filter for an export endpoint illustrates how to agree on behavior, coordinate dependencies and verify a change."
---

Development and test design can proceed in parallel from a shared specification. A date filter for an export endpoint illustrates how to agree on behavior, coordinate dependencies and verify a change.

## Define a testable change

> Add inclusive date filters to the export endpoint. Reject an inverted date range. Document the interface, then assign implementation and test design. Deliver a patch and test report.

## Handoff and acceptance

Cover same-day ranges, month boundaries and reversed dates. Run the tests on the developer’s exact revision. For failures record input, expectation, result and revision, then verify the corrected version.

## Turn acceptance criteria into test cases

Use a fixture with one row on each of January 31, February 1 and February 2. Agree on the time zone before sharing these cases with the tester.

| Start | End | Expected |
| --- | --- | --- |
| Feb 1 | Feb 1 | Only the Feb 1 row |
| Jan 31 | Feb 1 | Both rows, including the endpoints |
| Feb 2 | Feb 1 | The agreed validation error |

## Decide what can run in parallel

After agreeing on the interface, develop the change and prepare fixtures in parallel. Execution depends on both. If a same-day range returns nothing, preserve that test and ask the developer to check the end boundary. Repeat all cases and [verify the revision](/docs/en/guide/workbench/coding/).
