---
layout: ../../../../layouts/DocsLayout.astro
description: "GitHub MCP connects AgentTeams to GitHub repositories. An agent’s permissions determine whether it can read issues, inspect pull requests, push branches or submit changes."
---

GitHub MCP connects AgentTeams to GitHub repositories. An agent’s permissions determine whether it can read issues, inspect pull requests, push branches or submit changes.

## Scope access

Connect GitHub under Asset center → Tools. Limit access to the target repositories and required actions. Use the secure input card in the Manager conversation when squad setup asks for credentials.

## Verify reads first

Give a member an issue URL and request only its title, status and source link. Verify the result before authorizing a branch push or draft PR. See [community contributions](/docs/en/examples/community-contribution/).

## From issue analysis to a pull request

Give the agent a confirmed issue link and target branch. Start by asking whether it can reproduce the problem.

> Check this issue on the target branch. List the steps, actual and expected results, and likely files to change. Return the findings here. Don’t push changes or reply on GitHub yet.

If reproducible, specify a working branch, permitted directories and test requirements. Before opening a PR, check source and target repositories, branches, diff and report. Verify issue reads, pushes and pull requests separately.

For a missing repository, check visibility using the same authorized identity. Keep tokens out of public issues.
