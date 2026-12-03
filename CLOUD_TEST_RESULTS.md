# ClearWrite 0.6 cloud-engine test results

Run date: **2 December 2026 (Jamaica)**. Local validation used Node 24.22.3, Chromium, Java 21 and real LanguageTool 6.6. The container and GitHub workflows target Node 22. Bicep CLI 0.49.2 compiled both Azure templates without errors or warnings.

| Suite | Passed | Failed | Scope |
| --- | ---: | ---: | --- |
| `npm test` | 302 | 0 | Grammar/meaning guards, settings, gateway, worker, endpoint/config validation and deployment-script tests |
| Existing editor browser tests | 28 | 0 | Editing, formatting, undo, stale results and React field compatibility in Chromium |
| Cloud settings browser tests | 6 | 0 | Consent, HTTPS validation, host permission, token clearing and local compatibility |
| `npm run test:cloud-live` | 1 | 0 | Real Java startup in cloud mode, simulated ingress Host, six smoke assertions and clean shutdown |
| **Automated test total** | **337** | **0** | Separate from linguistic benchmark accuracy |

Six smoke assertions are inside the one integration test and are not counted again in the total. Browser settings tests stub Chrome permission/runtime APIs; worker tests stub fetch/storage; the cloud integration test runs the real Java engine and gateway over local HTTP with a cloud Host header. It does **not** test Azure's TLS termination or an installed Edge extension.

## Selected test cases and observed outcomes

| Case | Expected | Observed |
| --- | --- | --- |
| Cloud startup without deployment token or allowed hostname | Fail before Java/state creation | PASS — rejected configuration |
| Hosted `https://grammar.example.test` with consent and token | Pair through authenticated `/health` | PASS |
| Hosted plain HTTP / URL credentials / query / fragment / non-root path | Reject without transmitting draft/token | PASS |
| Hosted pairing without consent or browser permission | Block before health request | PASS |
| Change origin with a blank token | Do not reuse old origin's token | PASS |
| Persisted consent belongs to another hostname | Block draft transmission | PASS |
| Host permission revoked after pairing | Block subsequent draft transmission | PASS |
| Pending pairing finishes after Disable / Forget | Do not save a late enabled connection | PASS |
| Hosted draft contains recognised quotes/code | Mask literal text before POST | PASS |
| Token requested through content-script status | Return redacted status | PASS |
| Correct public Host with valid token | Accept metadata request | PASS — HTTP 200 |
| Unknown Host plus spoofed forwarded Host | Reject | PASS — HTTP 403 |
| No token / invalid token on grammar or metadata route | Reject | PASS — HTTP 401 |
| Public liveness/readiness | Return only boolean, without consuming grammar quota | PASS |
| Engine unavailable | Readiness 503, liveness 200 | PASS |
| Concurrent readiness probes | Coalesce upstream probes; recover after cached failure | PASS |
| Forwarded client IP changes after quota exhausted | Keep shared replica quota | PASS — HTTP 429 with Retry-After |
| Invalid JSON null / excessive body / JSONP media type | Reject before engine request | PASS — HTTP 400 / 413 / 415 |
| Concurrent grammar request exceeds configured capacity | Reject; restore capacity after completed request | PASS |
| Request supplies another upstream URL | Use fixed configured upstream | PASS |
| Azure deployment parameters | Secret outside command arguments, temporary file mode 0600 and removed | PASS — fake Azure CLI process test |
| Image build fails | Stop before application deployment | PASS — fake Azure CLI process test |
| Real engine input: `Please accomodate the request.` | Suggest `accommodate` | PASS — actual LanguageTool response |
| Real engine input: `She has went to the meeting.` | Suggest `gone` | PASS — actual LanguageTool response |
| Supervisor receives SIGTERM | Stop gateway and JVM, release both ports | PASS — exit code 0 |

Raw local output: [regression.log](tests/cloud-results/regression.log), [browser.log](tests/cloud-results/browser.log), [live.log](tests/cloud-results/live.log). Reproduction commands and deployment settings are in [deploy/README.md](deploy/README.md).

## Checks requiring the target environment

- **Azure infrastructure:** templates compiled; no Azure subscription was connected and no Azure resources were created. Resource provisioning, regional quota, image-pull identity propagation and real HTTPS ingress remain unverified.
- **Docker image:** Docker is unavailable in this local environment. The GitHub validation workflow builds the image and runs the real-engine smoke test; check that workflow's result before deploying.
- **Installed Chrome/Edge:** actual browser permission prompts, worker lifecycle and website-specific editors still require installation/pilot testing. Browser tests here use Chromium with API stubs.
- **Linguistic quality:** this hosting update does not change grammar rules or claim full-language correctness. The saved v0.5 benchmark remains **200/221 reference targets, with 21 unmet targets**. It was not rerun as part of the hosting change. See [Full_Service_Test_Report.html](Full_Service_Test_Report.html).
