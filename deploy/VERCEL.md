# Deploy the grammar engine to Vercel

Import Dwayne-Walters-2026/ClearWrite into Vercel, using the repository root (not service/) as Root Directory. Dockerfile.vercel selects Vercel's Container preset and packages Java LanguageTool plus the authenticated Node gateway. If the project was previously imported with another framework, select Container in project settings. No npm build command or static output directory is required.

## Required project environment variables

| Variable | Value |
| --- | --- |
| PORT | 8765 (also set in Vercel settings so ingress routes to this port) |
| CLEARWRITE_SERVICE_TOKEN | A random secret, 24–256 visible ASCII characters; generate 64 hex characters with openssl rand -hex 32 |
| CLEARWRITE_ALLOWED_HOSTS | Your stable production hostname, e.g. clearwrite-grammar.vercel.app; no scheme, port, path or wildcard |

The image defaults to cloud mode and 0.0.0.0 binding. Startup fails if the secret or allowed hostname is missing. Do not commit the token. Configure variables for Production; give Preview deployments separate tokens and exact allowed preview hostnames if testing them. Prefer the stable production domain for extension pairing. Hostname changes require redeployment with the new allowlist.

Allocate at least 2 GiB memory if your plan/settings support it. Java uses a 768 MiB heap plus native/JVM overhead. Container Runtime is currently documented as Beta; verify availability and the current limits for your project. Do not assume free usage. Vercel scales idle instances down; a first check may time out during startup. Retry after readiness succeeds.

## Deploy and connect

1. Save project environment settings, then deploy the main branch with Vercel's Git integration.
2. Verify /readyz returns HTTP 200 and only a boolean. /health without a token must return HTTP 401. A Vercel sign-in page or other HTML means Deployment Protection is intercepting requests: configure the production endpoint to allow API traffic while retaining ClearWrite's token authentication. Never put a Vercel bypass secret in the extension URL.
3. Run the supplied synthetic smoke check from a checkout, with CLEARWRITE_SMOKE_ORIGIN=https://your-production-host and CLEARWRITE_SERVICE_TOKEN set privately: node service/smoke.mjs.
4. In Chrome/Edge ClearWrite Settings, enter that HTTPS origin and the token, enable grammar requests, consent to hosted text sharing, and grant the requested hostname permission. Refresh enabled website tabs. No extension code update is required beyond v0.6.

Only the gateway receives public traffic; LanguageTool stays internal. The root .dockerignore allowlists runtime inputs so draft reports, extension assets, dependency caches and local secrets are excluded from the container build context.

Vercel may autoscale multiple instances. The gateway's concurrency/rate limits are per instance and do not enforce a global quota; this remains a private pilot with one shared credential. Operational code does not log drafts/tokens, but review Vercel's platform logging/retention settings for your deployment.

## Validation

GitHub Actions builds both the existing service Dockerfile and Dockerfile.vercel and runs the real LanguageTool smoke assertions against each. This checks container build/startup, authenticated readiness and expected spelling/verb corrections. A passing Docker job does not prove Vercel provisioning, TLS ingress, cold-start latency, account limits or Deployment Protection configuration. These require a deployment in your Vercel account. Azure/local hosting remains available.

Official reference: https://vercel.com/docs/functions/runtimes/container
