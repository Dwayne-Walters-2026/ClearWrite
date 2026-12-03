# ClearWrite 0.6 — cloud-hostable grammar engine

ClearWrite now integrates **LanguageTool 6.6 through a paired local or hosted HTTPS gateway**, with the existing offline checks and meaning-preservation guards retained. This is a real grammar engine and dictionary, not another collection of example-specific replacement strings. The self-hosted open-source engine does **not** include LanguageTool's cloud-only AI rules or guarantee that every English error is found.

## Vercel hosting

See [deploy/VERCEL.md](deploy/VERCEL.md) for the root Dockerfile.vercel deployment, required secret/hostname/PORT settings, verification and Chrome/Edge connection steps. Vercel deployment has not been performed in your account.

## Azure / cloud hosting

Host the **grammar engine**, with Chrome/Edge connecting over HTTPS. See [deploy/README.md](deploy/README.md) for Azure Container Apps templates, the manual GitHub deployment workflow, required secrets and another-container-host instructions. Cloud startup requires a secret and exact allowed hostname; pairing requires explicit text-sharing consent. Local hosting remains available.

[Cloud test cases and results](CLOUD_TEST_RESULTS.md) report implementation checks separately from linguistic accuracy. No Azure resources have been deployed by this update.

## Local quick start

1. Install or update the unpacked extension from this `clearwrite` folder in desktop Chrome/Edge. Reload its card and refresh existing tabs. Disable older duplicate installations.
2. Start the grammar service on the **same computer as the browser**, using either Docker Compose or Java/Node/Maven. See `service/README.md`.
3. Open the extension **Settings & personal dictionary**. Enter `http://127.0.0.1:8765` and the pairing token from the local service's token file.
4. Tick **Enable grammar requests** and click **Connect / save**. Grant the requested access to the local service. The connection is verified against the running engine before saving.
5. Reload enabled website tabs, enable ClearWrite on your page and focus a text field. Click **Check full grammar**. Alternatively, explicitly enable automatic checks after typing pauses in Settings.
6. Review findings before accepting or using Apply safe fixes. A changed draft invalidates the service result; request another full check after an individual correction, or enable automatic checking. Undo and conservative formatting safeguards remain available.

### Docker path

From `clearwrite/service`:

```sh
docker compose up --build -d
docker compose exec grammar cat /app/state/pairing-token
```

Copy that token into the extension's Settings, not into chat. The service port is published on host loopback only. This Docker configuration is supplied but was not built in the test environment. The Java/Node backend itself was run and tested directly.

## Existing v0.5 linguistic benchmark results

Open **View live grammar results** in the popup, or `Full_Service_Test_Report.html`.

| Suite | Passed | Total | Reference targets not fully achieved |
| --- | ---: | ---: | ---: |
| Existing rigorous cases | 145 | 151 | 6 |
| Your newer test set and answer key | 55 | 70 | 15 |
| Combined | 200 | 221 | 21 |

The benchmark made **295 real self-hosted requests**. It saved actual LanguageTool responses and normalized results, including rule IDs and their source. Local guards and offline corrections also contribute; the score must not be attributed to LanguageTool alone. Entirely protected text is skipped without a provider request. Both suites use en-GB unless the case specifies en-US.

One strict mismatch is a valid alternative: “He explained to me the process” instead of the reference “He explained the process to me”. It remains a mismatch in the recorded score. Other misses include embedded question order, some long-distance agreement/comma-splice constructions and some optional style rewrites.

Four additional **real-engine browser UI flows passed**: grammar correction, dictionary corrections with bulk/undo, stale-response rejection and offline fallback after a real gateway outage. A test bridge replaces Chrome runtime messaging in these browser flows. Installed-extension permissions/lifecycle, actual Gmail/Outlook editors and desktop Edge remain unverified.

The v0.5 implementation regression suite separately passed **273 checks**, covering supported policies, editor operations, gateway/authentication, token redaction, limits, timeouts and exclusions. This does not erase the 21 unmet linguistic/reference targets. `qa.html` is still the separate offline-guard policy test page, not a claim that the full service passes every test.

## Meaning and privacy

- **Correction:** supported local/provider error with a proposed replacement; acceptance is your choice.
- **Optional improvement:** style, tone, typography or dialect preference. Never bulk-applied. Extra spaces are now optional typography, matching your newer answer key.
- **Manual review:** an unknown actor/owner, negation, word meaning or risky provider proposal. No speculative replacement; engine and editor reject automated application.

Recognised quotes, code, URLs, emails, technical acronyms, SQL snippets and dictionary tokens are masked before the service request while preserving UTF-16 offsets and line breaks. Their replacement spans are suppressed. Known provider false positives on valid repetition, conditional “however”, “effect change”, proper names and scope-bearing “whether or not” are guarded. These checks are conservative; they are not full named-entity recognition or a guarantee of semantic equivalence.

The gateway requires a random pairing token. It is stored in trusted extension storage and never returned to website content scripts. The worker alone performs service requests. Site exclusions, sensitive-input exclusions and explicit opt-in apply. Requests go to your chosen local service or, after explicit consent, your HTTPS hosted service. Optional automatic mode sends the active eligible field after typing pauses. Disconnect deletes the browser's pairing token; Disable stops new requests. Browser host permissions can also be revoked through browser settings.

Drafts are not saved by ClearWrite. Operational request bodies are not logged; the benchmark files contain synthetic test fixtures only. The service runs independently of this chat and must be running locally or in your selected cloud host before using full grammar. If it is unavailable, the UI reports failure and leaves offline results available.

## Scope

Chrome/Edge desktop, en-GB/en-US, top-frame text/search inputs, textareas and conservative contenteditable support. Browser-internal pages, frames, shadow-root editors and Google Docs/canvas editors remain unsupported. Rich corrections must fit inside one text node. Input cap: 20,000 characters. The raw grammar response is capped; incomplete/truncated responses fail visibly. Default gateway limits: 2 concurrent checks, 90 authenticated requests/minute shared by the pilot credential per replica, 20-second upstream timeout. These controls are implemented, not a production-load certification.

## Development

```sh
npm install
npm test
npx playwright install chromium
npm run test:browser
npm run test:cloud-browser
```

After building service dependencies (`service/README.md`):

```sh
npm run test:cloud-live
npm run test:live
npm run test:live-browser
```

The live benchmark starts a fresh real engine and gateway, tests synthetic data, saves evidence and shuts them down. It reports reference failures instead of claiming a clean pass. The older offline-only rigorous runner remains available and has its own scope and historical results.

Key files: `provider-adapter.js`, `service-worker.js`, `service-client.js`, `service/gateway.mjs`, `service/live-benchmark.mjs`, `tests/service-results/live-results.json`, and `Full_Service_Test_Report.html`. Third-party runtime JARs are downloaded on your machine and intentionally excluded from git and the extension package. The supplied CW/pen/check icon is retained. No Grammarly affiliation or cloud API subscription is implied.
