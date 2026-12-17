---
layout: ../../../../layouts/DocsLayout.astro
description: "This guide covers upgrades for local containers and Kubernetes. Before upgrading, record the Core, Dashboard and agent versions, pause new assignments, allow active work to finish and back up the deployment."
---

This guide covers upgrades for local containers and Kubernetes. Before upgrading, record the Core, Dashboard and agent versions, pause new assignments, allow active work to finish and [back up the deployment](/docs/en/operations/backup/).

## Local upgrade

Run the [installer](/docs/en/quickstart/) as the original deployment user. Verify the detected configuration and volumes, then select the option to preserve data. Bash supports explicit targets such as `-v 1.2.9`. Restore the environment file first if detection fails.

## Kubernetes upgrade

For supported Helm installations, set `VERSION` to the target chart version without the leading v. Preview from the Core repository root and inspect the cluster, namespace, CRDs and images.

```bash
helm repo update
python3 install/k8s_upgrade.py --version "$VERSION"
```

After review, repeat with `--apply`. Check custom images separately. Verify existing conversations, model calls, assignments and file reads. [Detailed instructions](https://github.com/agentscope-ai/AgentTeams/blob/main/docs/usage/deployment/kubernetes.md)

## Choose post-upgrade checks

Use the same account, team and file recorded before the upgrade. Read old data first, then test new writes before resuming normal dispatch.

1. Find a pre-upgrade message and an accepted task, then open its attachment.
2. Ask Manager a new question and check the sender. Have an existing Worker run one read-only task.
3. Check actual runtime images. If only older agents fail, compare their settings and grants before considering recreation.

If old data disappears or writes fail, pause changes and record versions and the first error. Follow version-specific recovery guidance for schema changes before allowing more writes.
