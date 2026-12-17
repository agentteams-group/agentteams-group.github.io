---
layout: ../../../../../layouts/DocsLayout.astro
description: "Squad templates define roles, runtimes and skills. From a Manager conversation, administrators can deploy a development or debate squad, including its agents, skills and team membership."
---

Squad templates define roles, runtimes and skills. From a Manager conversation, administrators can deploy a development or debate squad, including its agents, skills and team membership.

## Templates and deployed squads

A **template** defines roles, runtimes and skills. A **deployed squad** is a team with its own identifier, members and work. Give each squad a unique identifier when reusing a template across projects.

## Choose a template

As an administrator, open a direct chat with the Manager and choose Deploy squad. Pick a template, enter a unique ID, repository if required and an optional model. If the action is missing, check permissions, room encryption and catalog access.

## Verify deployment

In Members & teams, verify the lead, roles and readiness. Check existing skills for version differences. Try the [development squad](/docs/en/examples/development-squad/) or [debate squad](/docs/en/examples/debate-squad/).

## Choose between templates

| | Debate squad | Development squad |
| --- | --- | --- |
| Use case | Compare options and expose assumptions | Investigate an issue, implement a change and test it in a repository |
| Prepare | A claim with two opposing positions | Repository, access scope and a reproducible issue |
| First check | Follow [three rounds](/docs/en/quickstart/task/) and inspect the verdict | Ask only for analysis and verify repository, issue number and reproduction steps |

Read the tool approval scope before deploying a development squad. Its request asks for automatic tool approval for four Workers. Use an approved test repository and scoped credentials. The debate template preserves existing permissions.

## Resume a partial setup

Copy the squad ID from the original request. Check existing members, model connections and skills. Ask Manager to list missing items and complete that deployment. Resolve ownership conflicts before changing an existing team.

## Frequently asked questions

### Will deployment process every issue in a repository?

Deployment prepares the members and skills. Check repository access, then give the lead one issue URL, a scope and acceptance criteria.

### What should I check before retrying?

Look for the team and any members already created under Members & teams. Record the failed role and error before retrying to avoid duplicate names.
