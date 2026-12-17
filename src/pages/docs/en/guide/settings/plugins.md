---
layout: ../../../../../layouts/DocsLayout.astro
description: "Plugins extend Dashboard with additional menus and pages. Settings → Plugins controls installation and activation. Settings → Updates shows the Dashboard version and available updates."
---

Plugins extend Dashboard with additional menus and pages. Settings → Plugins controls installation and activation. Settings → Updates shows the Dashboard version and available updates.

## Installation, activation and compatibility

**Installation** adds a plugin to the environment. **Activation** loads it into Dashboard. A plugin that calls a backend also needs a compatible service version and suitable permissions.

## Activate a plugin

Verify the source and manifest URL. Install and enable the plugin, then check the target menu. If it stays installed but inactive, inspect activation errors and resource paths. Disabling a plugin removes its entries.

## Check update scope

Record Dashboard, Core and client versions. After a Dashboard update, verify sign-in, tasks and required plugins. For a full deployment see [upgrades](/docs/en/operations/upgrade/).

## Diagnose an installed plugin that won’t open

For a monitoring plugin, check whether another authorized user on the same instance sees data. Then locate the failure.

1. **Missing menu item.** Check account role, enabled state and activation errors.
2. **Blank page.** Verify that the device can load scripts and styles from the manifest. Private addresses may be unreachable remotely.
3. **Page opens without data.** Check backend support, query permissions and whether samples exist.

Keep the previous manifest URL and working version. Retest the same resource and account after updating. Record the first failing step. After disabling a plugin, verify menu removal and check backend collection separately.

## Frequently asked questions

### Why is the new menu missing for a teammate?

Check that both accounts use the same Dashboard and that the teammate’s role has access. Administrative views such as monitoring may be restricted to administrators.

### Does updating Dashboard update the mobile app too?

Native clients are installed and updated separately. Review [client requirements](/docs/en/deploy/clients/) and check [version compatibility](/docs/en/reference/versions/) if features differ.
