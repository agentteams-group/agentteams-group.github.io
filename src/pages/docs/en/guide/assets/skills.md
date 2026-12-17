---
layout: ../../../../../layouts/DocsLayout.astro
description: "A skill packages instructions, scripts and templates for a recurring task. Teams maintain the library in Asset center → Skills and distribute skills to selected agents."
---

A skill packages instructions, scripts and templates for a recurring task. Teams maintain the library in Asset center → Skills and distribute skills to selected agents.

## Catalog and workspace

The **catalog** stores packages for distribution. An agent reads the instructions and resources from its **workspace**. Inspect the files there to verify which revision it received.

## Package and upload

Create `SKILL.md` with a name, description and steps. Package scripts and templates alongside it, preserving relative paths. Upload the ZIP under Asset center → Skills and inspect the preview.

[![Sample skills catalog](/images/dashboard-tour/skills.webp)](/images/dashboard-tour/skills-hd.webp)

## Distribute and update

Distribute to selected Workers while idle because an update may restart them. Inspect the assignment and request a sample result. After republishing, check the effective files, especially local edits.

## Give an agent a reusable review checklist

Create `meeting-review/SKILL.md` with the following content. The description sets the trigger and the instructions explain how to handle missing data.

```markdown
---
name: meeting-review
description: Compare time costs and blockers when reviewing a stand-up pilot.
---

1. List total time spent meeting, writing and reading separately.
2. List unresolved blockers and owners.
3. Show the numbers behind each conclusion. Mark missing data as unknown.
```

Zip the `meeting-review` folder. Open the archive and check that the folder is at the top level with `SKILL.md` directly inside. After uploading, search for the name and check rule three in the preview. Distribute to one test agent first.

> Use meeting-review to assess yesterday’s pilot. Eight people used to meet for 15 minutes each. They now spend five minutes each writing. Reading time is unknown. One blocker has no owner.

Look for 120 meeting minutes, 40 writing minutes and two gaps, reading time and owner. If the agent claims 80 minutes saved, check whether rule three reached the agent before rolling out the skill.

## Frequently asked questions

### Why did the agent skip a skill I uploaded?

Check distribution to the Worker doing the task. Make sure the description explains when to use the skill. Name the skill and expected output in a test request.

### Why does a skill load but fail partway through?

Check the failing step for missing scripts, templates or relative paths in the archive. For external services, verify [tool access](/docs/en/guide/assets/tools/).
