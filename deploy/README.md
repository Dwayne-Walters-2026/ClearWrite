# Host the ClearWrite grammar engine

Deploy **LanguageTool plus its authenticated ClearWrite gateway**. Chrome/Edge keep the extension installed locally and send full-check requests to the HTTPS gateway. Offline checks remain available. The extension contains no cloud credential or fixed deployment URL.

## Azure Container Apps

The supplied templates create a private Azure Container Registry (Basic, admin account disabled), a managed identity with AcrPull, a Consumption environment and one Container App. Only port 8765 is published through HTTPS ingress; Java's port 8081 is not exposed. The token is an Azure Container Apps secret. No log workspace or request-body logging is configured.

The default is **1 CPU, 2 GiB RAM, one warm replica**, suitable for a private pilot. This incurs Azure charges, including the registry. Set minimum replicas to 0 to allow scale-to-zero; the first request after idle can time out while Java/container infrastructure starts. Retry once the service is ready. Do not assume this deployment is free. Confirm available regional capacity and your subscription's budget before running deployment.

### First-time Azure setup

Use an Azure subscription and a resource group dedicated to ClearWrite. Register `Microsoft.App`, `Microsoft.ContainerRegistry` and `Microsoft.ManagedIdentity` once in that subscription. The identity running deployment needs Contributor on the resource group plus permission to assign the image-pull role (for example Role Based Access Control Administrator scoped to that group). A subscription administrator can create the group/register providers before granting these scoped permissions. Use a current Azure CLI with Bicep installed (`az bicep install`).

From a checked-out repository root, signed in with `az login`:

```bash
export AZURE_RESOURCE_GROUP=clearwrite-rg
export AZURE_LOCATION=eastus
export AZURE_REGISTRY_NAME=yourgloballyuniqueclearwriteacr
export AZURE_APP_NAME=clearwrite-grammar
export CLEARWRITE_MIN_REPLICAS=1
export CLEARWRITE_SERVICE_TOKEN=$(openssl rand -hex 32)
bash deploy/azure/deploy.sh
```

Keep the generated token in your password manager or secret manager, then enter it only in the extension Settings. The script prints the resulting HTTPS origin, never the token. It builds the checked-out `service/Dockerfile` in ACR, tags the image with the Git commit SHA, and deploys Bicep. It uses a temporary file with mode 0600 for the secure deployment parameter and removes it on exit. Do not run it with shell tracing. Run from a clean checkout of the intended commit; local uncommitted edits would otherwise be included in the image tagged with that commit.

If the first image pull fails immediately after identity creation, allow Azure role-assignment propagation and rerun deployment. A failed deployment can leave chargeable resources in the group; inspect its deployment status in Azure before retrying. No Azure resources are created merely by cloning this repo or running `npm test`.

### Deploy from GitHub

1. Merge the cloud-support PR, then create a GitHub Actions environment named **azure**, restricted to the main branch. Configure environment reviewers if supported by your repository plan.
2. Create an Azure application/service principal or managed identity with a federated credential for issuer `https://token.actions.githubusercontent.com`, audience `api://AzureADTokenExchange`, subject `repo:Dwayne-Walters-2026/ClearWrite:environment:azure`. Grant the resource-group permissions above. This uses OIDC and needs no Azure client secret.
3. Configure these **environment secrets** in GitHub:

| Secret | Value |
| --- | --- |
| `AZURE_CLIENT_ID` | Federated application/identity client ID |
| `AZURE_TENANT_ID` | Microsoft Entra tenant ID |
| `AZURE_SUBSCRIPTION_ID` | Subscription ID |
| `CLEARWRITE_SERVICE_TOKEN` | New random 64-character hex token |

4. Configure these **environment variables**:

| Variable | Example / default |
| --- | --- |
| `AZURE_RESOURCE_GROUP` | `clearwrite-rg` (required) |
| `AZURE_LOCATION` | `eastus` (required) |
| `AZURE_REGISTRY_NAME` | Globally unique lowercase alphanumeric name, 5–50 characters (required) |
| `AZURE_APP_NAME` | `clearwrite-grammar` |
| `CLEARWRITE_MIN_REPLICAS` | `1`; use `0` for scale-to-zero |

5. Check **Validate ClearWrite** succeeds for the intended commit. Run **Deploy grammar engine to Azure** manually from Actions on main. It tests the source, builds the image, deploys it and runs real-engine smoke checks against the returned HTTPS endpoint. The deployment workflow never runs on a push or PR automatically.

The validation workflow runs regression/browser checks, compiles both Bicep templates, and builds/tests the actual Docker image without an Azure subscription. A green validation job is not proof that an Azure subscription deployment succeeded.

### Connect Chrome and Edge

Load/reload extension version 0.6 from this repository in `chrome://extensions` or `edge://extensions`, then refresh enabled website tabs. Open ClearWrite Settings, paste the deployment's HTTPS **origin** (no `/check` path), enter its token, enable grammar requests and tick **Allow eligible draft text to be sent to this hosted service**. Save and grant access to that hostname. Automatic full checks remain optional. Changing the origin clears consent and requires a token for the new endpoint.

### Verification, updates and rotation

```bash
export CLEARWRITE_SMOKE_ORIGIN=https://your-app.your-environment.azurecontainerapps.io
# Set CLEARWRITE_SERVICE_TOKEN through your secret manager or current shell.
node service/smoke.mjs
```

The smoke check uses synthetic text only: infrastructure probes, authenticated metadata, unauthenticated rejection, and real suggestions for `accomodate` and `has went`. It does not measure general-English accuracy. Endpoint paths:

| Route | Authentication | Purpose |
| --- | --- | --- |
| `GET /livez` | Public | Minimal `{ "ok": true }`; gateway process is alive |
| `GET /readyz` | Public | Minimal boolean; verifies Java English support, coalesced/cached probes |
| `GET /health` | Bearer token | Pairing check, engine identity and limits |
| `POST /check` | Bearer token | Bounded grammar request |

Rotate by updating `CLEARWRITE_SERVICE_TOKEN` in the GitHub environment/secret manager and redeploying, then reconnect each browser with the new token. Old browser tokens will be rejected. A single token is intended for one owner or a small trusted pilot. There are no individual accounts, user-level revocation or distributed quotas. The 90/minute quota is shared across that credential on each replica, ignores forwarded IP headers, and the template caps replicas at one; rollout overlap is not a distributed limit.

For rollback, redeploy a known-good Git commit from a clean checkout using the manual script and the same app/registry names and current token. Verify the engine before resuming checks. To stop costs, remove the dedicated ClearWrite resource group through Azure after confirming it contains no other applications; stopping the app alone leaves registry charges.

## Another container host

Use `service/Dockerfile` on a Linux container host that provides HTTPS termination, at least 2 GiB RAM, runtime secrets, a public hostname and health probes. Build with context `service/`; configure:

| Environment | Required value |
| --- | --- |
| `CLEARWRITE_MODE` | `cloud` |
| `CLEARWRITE_SERVICE_TOKEN` | Random runtime secret, 24–256 visible ASCII characters |
| `CLEARWRITE_ALLOWED_HOSTS` | Exact public hostname; comma-separated for additional approved names, without schemes/ports/wildcards |
| `CLEARWRITE_BIND` | `0.0.0.0` |
| `PORT` | Host's internal gateway port; default 8765 (`CLEARWRITE_PORT` takes precedence) |

Terminate TLS at the host/reverse proxy, preserve the original Host header, expose only the gateway port, and configure `/readyz` plus a startup allowance of at least 120 seconds. Keep one replica until you add shared rate limiting and per-user authentication. Use the same HTTPS pairing and smoke instructions. The existing `service/compose.yaml` deliberately remains a loopback-only local setup.

## Validation scope

See [CLOUD_TEST_RESULTS.md](../CLOUD_TEST_RESULTS.md). The source and local real-engine startup were tested; **no Azure subscription deployment is claimed**. The hosting change does not resolve the 21 unmet linguistic targets recorded in the v0.5 benchmark.

Primary references: [Container Apps resource schema](https://learn.microsoft.com/en-us/azure/templates/microsoft.app/2025-01-01/containerapps), [managed identity image pulls](https://learn.microsoft.com/en-us/azure/container-apps/managed-identity-image-pull), [health probes](https://learn.microsoft.com/en-us/azure/container-apps/health-probes), [GitHub OIDC for Azure](https://learn.microsoft.com/en-us/azure/developer/github/connect-from-azure-openid-connect).
