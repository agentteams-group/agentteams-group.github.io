---
layout: ../../../../../layouts/DocsLayout.astro
description: "Asset center → Models manages cloud and local model connections, available model IDs and access grants for individual agents."
---

Asset center → Models manages cloud and local model connections, available model IDs and access grants for individual agents.

## Providers, model IDs and access

A **provider connection** holds the endpoint and credentials. A **model ID** selects one of the models available through that connection. **Access grants** determine which agents may use them.

## Connect a provider

1. Choose a provider and region. Enter a connection name and API key.
2. For compatible services, enter the base URL and callable model ID. Avoid duplicating `/v1`.
3. Test and save. Record the timestamp and status code for failures.

## Local endpoints

Check reachability from the gateway. Inside a container, localhost points to the container. If the test reports a private network restriction, ask an administrator to verify and allow the specific host on supported versions.

## Assign and switch

Open the agent’s model settings. Select an authorized provider and model, save and verify the next conversation turn. Let an active turn finish before testing the change.

## Change the model for one agent

Suppose a debate host keeps missing the final disagreement. Save six speech summaries as fixed input. Ask the host to list disputed claims with supporting turns. Record its current connection and model before changing that agent’s settings.

Repeat with the same material. Compare citations, handling of assumptions and response time. Leave the debaters unchanged. If [tracing](/docs/en/guide/observability/tracing/) is enabled, verify the model used by the new request.

## Narrow down a failure

| Symptom | First check |
| --- | --- |
| Every agent on a connection fails | Credential expiry, endpoint, region and balance |
| One agent fails | Its alias, provider binding and grants |
| Short questions work but long reports fail | Request length, output limit, timeout and provider error |
| Works in a browser but fails in a container | Localhost points inside the container. Check reachability from the calling service |

## Frequently asked questions

### Why can the provider test pass while an agent request fails?

Check that the agent uses the tested connection. Verify the model ID, region and provider account access, then follow [model troubleshooting](/docs/en/faq/resources/) for the reported error.

### Does switching one agent’s model affect others?

Changing an agent’s selection applies to that agent. Before editing a shared endpoint or credential, check which other agents rely on it.
