---
layout: ../../../../layouts/DocsLayout.astro
description: "The debate squad consists of a host and two speakers. The host serves as Team Leader, and one Worker represents each side throughout the three rounds."
---

The debate squad consists of a host and two speakers. The host serves as Team Leader, and one Worker represents each side throughout the three rounds.

Open Members & teams → Teams and select debate-cup to view the roster and roles.

## Match names to roles

If you chose a different squad ID, substitute it for `debate-cup` below.

| Member | Role skill | What to expect |
| --- | --- | --- |
| `debate-cup-leader` | `debate-squad-host` | Remains neutral, confirms the motion, assigns turns and delivers a verdict |
| `debate-cup-pro` | `debate-squad-pro` | Defends the motion and responds to objections |
| `debate-cup-con` | `debate-squad-con` | Challenges the motion with counterexamples and questions about scope |

In Members & teams → Agents, check each agent’s status, model and skill. All three can use the same model. Their role skills explain how they participate. If a skill is missing, ask Manager to check [skill distribution](/docs/en/guide/assets/skills/).

## No deployment button

Check that you’re in a private Manager chat in Assistant and signed in as an administrator. If only the development squad appears, check the Dashboard version and [squad catalog](/examples/squads.json). The debate template needs no repository.

## Model verification is pending

A queued check is still in progress. For a failure, verify the agent’s model alias, connection and grants. Ask Manager to resume the original request and reuse existing agents. If the administrator cannot be identified, check the signed-in Matrix account against the user record.

## Can’t find the host?

If the team appears in administration but the room is missing, check your membership. If only two agents appear, return to the deployment conversation and look for model verification or startup errors. Keep the same squad ID to avoid splitting the conversation across teams.
