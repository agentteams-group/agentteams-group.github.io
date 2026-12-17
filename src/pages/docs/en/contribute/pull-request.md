---
layout: ../../../../layouts/DocsLayout.astro
description: "This guide follows a Dashboard fix for long titles that obscure task status, from a reproducible issue report through local testing and a pull request."
---

This guide follows a Dashboard fix for long titles that obscure task status, from a reproducible issue report through local testing and a pull request.

## Before writing code

Choose Dashboard from the [repository map](/docs/en/contribute/) and search existing issues. Compare a short title with a long one using the same account at two window widths. Record the browser, width, Dashboard version and whether the detail view also breaks.

> Example: At 390 pixels, a long task title covers the review status. Short titles work. The title should wrap, the status should remain visible and selecting the card should open the correct task.

## Work on a branch

Fork the repository on GitHub. From a clean upstream clone, create a branch and add your fork as a push destination. Replace YOUR_NAME with your account.

```bash
git switch -c fix/task-title-wrap
git remote add fork https://github.com/YOUR_NAME/agentteams-dashboard.git
npm run typecheck
npm test -- src/components/dashboard/sections/projects
```

After editing, repeat both title cases and try the English interface. The test command targets one directory. Confirm wrapping and tap targets in the browser too. Stage only relevant files and inspect screenshots, logs and any environment files.

```bash
git add -p
git diff --cached
git commit -m "Keep task status visible beside long titles"
git push -u fork fix/task-title-wrap
```

## Make the change easy to review

1. Open a PR against the upstream repository. Link the issue, describe the behavior and expected result, and include matching screenshots with private information removed.
2. Record commands, viewport sizes and untested platforms. State explicitly if verification was browser-only.
3. For paired harness and Core changes, link both PRs. Land the harness implementation first, then update the Core submodule pointer and verify the pinned commit.

See [the community issue walkthrough](/docs/en/examples/community-contribution/) for an example of dividing reproduction, implementation, verification and human review.
