---
layout: ../../../../layouts/DocsLayout.astro
description: "Manager uses a model provider to process messages and coordinate work. Initial setup covers the provider connection, model selection and a test conversation."
---

Manager uses a model provider to process messages and coordinate work. Initial setup covers the provider connection, model selection and a test conversation.

## Gather provider details

Obtain the key, service URL and callable model ID from the same provider account. Check region and plan access. The model ID can differ from its display name.

## Save and test

1. Sign in as administrator and open the Manager conversation. Follow the model setup prompt or open Asset center → Models.
2. Choose a provider and model. For a custom endpoint, enter its base URL and put the key in the credential field.
3. Test the connection, save and check the model assigned to the Manager.

## Verify a real conversation

> Hi! What can you help me with?

Once you get a reply, [deploy the debate squad](/docs/en/quickstart/agent/). If the model appears in the list but requests fail, check grants and [provider errors](/docs/en/faq/resources/).

## Match the fields to your provider

Suppose your provider lists a deployment named “Debate assistant.” Open its request example and compare it with the settings.

| Field | Where to look | Common mix-up |
| --- | --- | --- |
| Model | The request’s `model` value | A display name may only be a label |
| Base URL | Provider’s API prefix | Preserve the version path required by the protocol and avoid duplicating the chat endpoint |
| API key | Credential for that project and region | Projects under one account can have different permissions and quotas |

## When the test passes but chat fails

Send a fresh message. The connection test checks access with the supplied settings. A live conversation also depends on the model assigned to Manager and its permission to use it. Check both before investigating the request error.

If Manager replies but the host doesn’t, keep the working configuration and [compare the agents](/docs/en/guide/assets/models/). Record the provider, model, time and a redacted error.
