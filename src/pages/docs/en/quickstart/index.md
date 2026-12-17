---
layout: ../../../../layouts/DocsLayout.astro
description: "The debate template creates a host and two opposing speakers and assigns their skills. This quickstart covers deployment, starting a debate and reviewing the speeches and verdict on the task board."
---

The debate template creates a host and two opposing speakers and assigns their skills. This quickstart covers deployment, starting a debate and reviewing the speeches and verdict on the task board.

## Deploy the debate squad

If you have an AgentTeams 1.3.0 workspace with squad templates and a working model, sign in to Dashboard as an administrator.

1. Open your private chat with Manager in Assistant. Choose Deploy squad → Debate squad.
2. Keep the default ID `debate-cup` and leave the shared model blank to use the default. Click Deploy and wait for Manager to confirm the squad is ready.
3. Open the squad room in My Teams. Select the host from the mention list and send this message.

> Start a debate on “In the age of AI, do young people still need to start with basic tasks at work?”

The default is three rounds. Open Workbench → Task board and select the debate to [review six speeches and the verdict](/docs/en/quickstart/task/).

Already have a squad? Start at step 3. For a missing button or an unavailable member, see [troubleshooting](/docs/en/quickstart/team/).

> Need a workspace? The local installation below defaults to v1.2.9. The debate template requires a 1.3.0 workspace with Codex and a compatible Dashboard. [Check versions](/docs/en/reference/versions/) first.

## Prepare the host

Start Docker or a compatible Podman environment. Allow at least two CPU cores and 4 GB of available memory. For multiple agents, start with four cores and 8 GB. On Windows use Linux containers.

Have your model ID, service URL and API key handy. You can configure the model after signing in. In the terminal where you plan to install AgentTeams, check the container engine. Substitute `podman` if needed.

```bash
docker info
docker ps -a
```

Look for server information in the first result. Check the second for an existing installation, including stopped containers. Identify its owner and data directory before continuing.

## Run the installer

On macOS or Linux, run the following command in a terminal.

```bash
curl -fsSL https://agentteams.cloud/install.sh | bash
```

On Windows, run this in PowerShell.

```powershell
iwr -UseBasicParsing https://agentteams.cloud/install.ps1 | iex
```

Review the [Bash](/install.sh) or [PowerShell](/install.ps1) script if needed. For an existing deployment, read the [upgrade guide](/docs/en/operations/upgrade/) first.

1. Keep the defaults for a first run. If prompted, select a provider you have access to. Enter secrets only in credential fields.
2. Allow time for the first image download. If it fails, note the image name and the first error. Check which containers started before retrying.
3. Keep the Dashboard URL, admin name and configuration path. Save the password in a password manager. Keep credentials out of screenshots.

See the [macOS and Linux](/docs/en/deploy/local/) or [Windows](/docs/en/deploy/windows/) instructions for platform-specific choices.

## Sign in

Use the administrator credentials and URL printed by the installer. Dashboard normally opens at `http://127.0.0.1:13000`. If your existing instance only has Element Web, [add Dashboard](/docs/en/deploy/dashboard/).

## Verify the installation

Open Assistant and select Manager. Ask “Hi! What can you help me with?”

| What you see | Next check |
| --- | --- |
| Browser can’t connect | Check the printed port and container status. On a different device, use a [reachable address](/docs/en/deploy/network/). |
| Sign-in fails | Check that the account belongs to this instance and that you used the Dashboard URL. |
| The conversation asks for a model | [Configure the first provider](/docs/en/quickstart/model/). |
| Manager replies | [Deploy the debate squad](/docs/en/quickstart/agent/). |
