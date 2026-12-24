---
layout: ../../../../layouts/DocsLayout.astro
description: "Core, Dashboard, native clients and runtime images have independent release cycles. Feature availability depends on the versions deployed together and the permissions of the signed-in account."
---

Core, Dashboard, native clients and runtime images have independent release cycles. Feature availability depends on the versions deployed together and the permissions of the signed-in account.

## Clients and server

The [v0.0.2 preview for iOS, Android and macOS](/docs/en/deploy/clients/#apps) targets **AgentTeams 1.3.1**. Installing a client leaves the server version unchanged. Check your workspace version with the administrator. The web client uses the Dashboard deployed in your workspace.

The [watchOS and Wear OS 0.0.1 previews](/docs/en/deploy/clients/#watches) are standalone builds for AgentTeams 1.3.1. Both use their own login.

## Identify installed versions

Check the stable [installer](/docs/en/quickstart/) and [standalone Dashboard](/docs/en/deploy/dashboard/). Compare running images via `docker ps --format '{{.Names}} {{.Image}}'`. On Kubernetes use `helm list -n agentteams-system` and inspect Pod images.

## Missing features

Older versions may list Tracing under Workbench. Group steering, rework, QR setup and secure input require matching components. Check permissions, [Core releases](https://github.com/agentscope-ai/AgentTeams/releases) and [Dashboard releases](https://github.com/agentteams-group/agentteams-dashboard/releases).

## Which versions to report

| Problem | Record together |
| --- | --- |
| App lacks a scan action | Operating system, app version and workspace release |
| Only the development template appears | Dashboard and Core releases, account role and catalog availability |
| Agents behave differently on one task | Runtime image, model and distributed skill version for each |
| An installer update appears to change nothing | Selected version, running image and URL visited |

Reproduce with one account and workspace. If web and native views disagree, include both observations for the same task and their refresh times.
