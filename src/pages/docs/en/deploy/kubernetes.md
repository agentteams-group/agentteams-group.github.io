---
layout: ../../../../layouts/DocsLayout.astro
description: "The AgentTeams Helm chart installs the platform in a dedicated namespace. Installation requires Kubernetes 1.24 or later, Helm 3.7 or later, a default StorageClass and permission to create CRDs."
---

The AgentTeams Helm chart installs the platform in a dedicated namespace. Installation requires Kubernetes 1.24 or later, Helm 3.7 or later, a default StorageClass and permission to create CRDs.

## Prepare values

Check `kubectl config current-context` and `kubectl get storageclass`. Save these values in an access-restricted agentteams-values.yaml, replacing the model and key. This example uses temporary port forwarding.

```yaml
credentials:
  llmProvider: openai-compat
  llmApiKey: "<API_KEY>"
  defaultModel: "<MODEL_ID>"
gateway:
  publicURL: http://localhost:18080
```

For a compatible endpoint, also set `credentials.llmBaseUrl`. Keep credentials out of version control. The chart can generate the initial administrator password.

## Install and verify

```bash
helm repo add agentteams https://agentteams.cloud/helm-charts
helm repo update agentteams
helm install agentteams agentteams/agentteams -n agentteams-system \
  --create-namespace -f agentteams-values.yaml --wait --timeout 15m
kubectl get pods,pvc -n agentteams-system
kubectl port-forward -n agentteams-system svc/higress-gateway 18080:80
```

Keep the forward open and run `curl http://localhost:18080/_matrix/client/versions` in another terminal. Check for a versions response, a ready Manager and a successful message exchange.

## Persistent access

The forward ends with the terminal session. Configure a [domain, TLS and Dashboard upstream](/docs/en/deploy/network/#kubernetes). For an existing release, use the [upgrade guide](/docs/en/operations/upgrade/).

## Investigate a timeout

```bash
kubectl config current-context
helm status agentteams -n agentteams-system
kubectl get events -n agentteams-system --sort-by=.metadata.creationTimestamp
```

- **PVC Pending.** Check storage class, access modes and provisioning events.
- **Pod Pending.** Review scheduling events, available resources, node constraints and volumes.
- **ImagePullBackOff.** Capture the image reference and pull error. Check registry access and credentials.
- **Ready services but failed sign-in.** Compare the forwarded Matrix endpoint with the public route. Check certificates, routing and destination.

Inspect the existing release before proceeding after a timeout to avoid a second installation in a different namespace.
