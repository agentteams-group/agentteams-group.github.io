---
layout: ../../../../layouts/DocsLayout.astro
description: "Dashboard plugins register menus, pages and workspace content through extension points. A manifest identifies the entry module, which registers features on activation and releases resources on deactivation."
---

Dashboard plugins register menus, pages and workspace content through extension points. A manifest identifies the entry module, which registers features on activation and releases resources on deactivation.

## Create an entry point

Declare a unique ID and entry module in `plugin.json`. Register contributions in `activate(api)` and keep subscription cleanup functions. Serve the manifest and resources where Dashboard can reach them.

## Test locally

Add the manifest URL in Settings → Plugins. Enable it and open the page. Disable it to check menu and listener cleanup. Reload and test restricted roles and failed asset requests. [Plugin development](https://github.com/agentteams-group/agentteams-dashboard/blob/main/docs/plugin-development.md)

## Test the lifecycle with a read-only page

Start with a page displaying the current team. After activation, check for one sidebar entry and a title that follows team changes. Prompt for a team when none is selected. On query failure, clear stale results and show an error.

Switch teams after deactivation and check for leftover requests. Reactivation should register each listener once. If identical requests accumulate, inspect subscription cleanup on deactivation.
