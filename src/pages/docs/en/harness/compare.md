---
layout: ../../../../layouts/DocsLayout.astro
description: "An agent runtime, or harness, receives messages, invokes tools and maintains session state. Supported roles, model protocols and messaging features vary by runtime."
---

An agent runtime, or harness, receives messages, invokes tools and maintains session state. Supported roles, model protocols and messaging features vary by runtime.

## Start with the defaults

The current Bash installer and Helm chart use **QwenPaw** for the Manager and **Codex** for new Workers. An upgraded instance may retain earlier settings. Check the image running on each member before changing the defaults.

## Compare runtimes

| Use case | Runtime | Check first |
| --- | --- | --- |
| Coordinate work and manage members | QwenPaw | Model access and Manager permissions |
| Edit code and run tests | Codex | Responses API support |
| Reuse Hermes workflows | Hermes | Skills and session recovery |
| Try the DeepSeek CLI | DeepSeek Harness | Message delivery in an unencrypted test room |
| Evaluate Claude Code | Claude Code | Experimental. Requires a separate image and a compatible model |
| Keep an existing environment | OpenHuman or OpenClaw | Role and image support in your release |

## Test the fit

Create a trial member. Ask it to extract three points from a short document, then follow up on the second point. Test a tool call and a file handoff. Compare results, elapsed time and cost using the same inputs.

See [runtime configuration](/docs/en/harness/runtimes/) and [version compatibility](/docs/en/reference/versions/).

## Compare two runtimes fairly

Give two agents the same non-sensitive meeting notes. Ask for decisions, owners and deadlines. Keep model, tool grants and material consistent. Dates absent from the source should remain unknown.

Follow up on the second item. Supply a revised date and request a file. Record time to first reply and delivery, manual corrections and model usage. If a runtime requires a different model, document that difference.
