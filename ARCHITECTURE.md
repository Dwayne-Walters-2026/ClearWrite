# Architecture — 0.4

`popup.js` handles manual page activation and user-initiated optional site-permission requests. It injects bundled scripts into the current tab's isolated extension world. No code is fetched remotely.

`background.js` owns preference writes, serialises concurrent requests, validates callers, gates automatic registration on actual host permissions and unregisters excluded or revoked sites. Storage is restricted to trusted extension contexts; content scripts retrieve preferences through validated runtime messages. Only a single dictionary word is accepted from page content scripts for a write. General preference updates require an extension-page sender.

`preferences.js` validates dictionary, categories and HTTP/HTTPS origins. `settings.js` provides the same client interface to the popup, options, practice editor and page scripts. Without an installed extension, the practice editor has an in-memory fallback.

`engine.js` is a deterministic rule engine returning UTF-16 offsets, original text, proposed replacement and explanation. It has no browser, provider or network dependency. Checks honour categories and dictionary. The non-overlapping issue set is computed in sorted order.

`adapter.js` maps plain fields or visible rich-text text nodes into a bounded text model. Rich-text boundaries become newlines. Protected children do not supply checkable text. The adapter rechecks field eligibility and exact text; the controller also checks markup signatures before acceptance. A rich-text correction must fit inside one text node. Native Chromium editing transactions preserve editor history where supported; a native value setter and input event are the fallback for plain controls only. A cancellable beforeinput preflight lets the website veto an edit. A correction that would exceed a plain field's maxlength is rejected before editing.

`content.js` owns the active field, debouncing, composition state, transient ignore/undo state, selection, suggestion UI and visual marks. The panel uses a closed shadow root. Rich-text ranges provide mark geometry; an invisible typography mirror provides plain-field mark geometry. Mark rendering does not insert wrappers into the website's editable content. Scroll and resize rendering uses animation-frame throttling.

An undo record is usable only for the same unchanged field and most recent assistant correction. Input, observed DOM changes and field switches invalidate it. Rich-text native undo and site-specific editor transactions still require a real-site compatibility pilot.

## Technical references
- [Chrome scripting and registered content scripts](https://developer.chrome.com/docs/extensions/reference/api/scripting)
- [Optional runtime permissions](https://developer.chrome.com/docs/extensions/reference/api/permissions)
- [Chrome extension storage and access levels](https://developer.chrome.com/docs/extensions/reference/api/storage)
- [beforeinput](https://developer.mozilla.org/en-US/docs/Web/API/Element/beforeinput_event)
- [Deprecated execCommand and edit-history considerations](https://developer.mozilla.org/en-US/docs/Web/API/Document/execCommand)

These implementation references do not establish third-party editor compatibility.

## 0.3 additions

Rules return a stable ruleId, broad category, specific type, kind (error/improvement/review), reviewOnly flag, exact offsets and explanation. Finite lexical lists and bounded patterns implement the demonstrated constructions; they are not a full parser. Singular subject heads suppress conflicting nearby plural rules. Alternative dialect spellings appear as optional Clarity advice. Proper nouns and technical terms need a broader context engine for robust handling outside the benchmark.

`applyAllCompatible` applies only non-review error-level findings, recomputing offsets on subsequent passes. The page controller's bulk action applies the currently visible compatible error set; a rescan can expose more fixes. The rich adapter groups same-node edits and applies groups from right to left, recording native transactions for batch undo. Failed or cancelled edits stop the batch; partial results and warnings remain visible.

`test-cases.js` is the synthetic acceptance dataset. `qa.html`/`qa.js` run deterministic default-preference checks and generate an optional user-downloaded JSON result. The practice selector can load any fixture. These pages do not certify installed-extension or third-party editor compatibility.

## 0.4 meaning-first contract

Manual findings have `kind: review`, `reviewOnly: true`, `action: manual` and `replacement: null`. Engine apply rejects them; adapter canReplace returns false and replace rejects before touching the field. The UI displays an explanatory manual review and a Locate action, not an invented alternative. Valid different-owner pronouns are not flagged.

Protected intervals cover recognised quotations, fenced/inline code, URLs, domains and email addresses. Candidate intervals overlapping them are suppressed. Rich-text adapters additionally exclude CODE/PRE/KBD/SAMP and explicit opt-out subtrees. Dialect/proper-name guards are conservative; this is not full named-entity recognition. Supported local grammar corrections and optional advice remain separate from manual uncertainty.

The rigorous runner uses a separately authored case catalogue, applies identical expectations to saved baseline/current engines and records every result. Unsupported coverage probes are not silently skipped or counted as successes; the strict runner fails. Implementation regression assertions target the supported policy cases and are reported with their own denominator.

## 0.5 service architecture

The content controller calls service-client.js, which sends a runtime request to service-worker.js. The worker reads a separate trusted pairing configuration, checks enabled state and site exclusions, masks protected spans, and POSTs to the local authenticated gateway. The gateway bounds/authenticates the request, calls the real LanguageTool HTTP server and returns bounded results. The worker normalises/merges provider matches with the offline guards; content applies only explicit user edits. Complete target text and markup signatures plus request revisions reject stale results. Service checks may be manual or explicitly automatic after a pause; local scans remain available during outages.

Provider offsets use UTF-16, preserving alignment through length-preserving masking. Recognised critical tokens (modality, negation, quantities, referents and causal/scope words) changing across a proposal produce manual-only findings, with selected tested grammar exceptions. This is a conservative heuristic, not semantic equivalence proof. Known false positives are suppressed; raw responses remain available in synthetic benchmark evidence. Zero-length insertion proposals are supported at representable caret positions. Detailed rule/source IDs are retained.

Runtime secrets never enter a content-script settings response. The default gateway is bound to loopback, has no public CORS grant, and requires a pairing token; it is not a publicly deployed multi-user product. The test bridge used in live-browser-check.mjs exercises a real backend but does not replace installed Chrome/Edge runtime testing.


## 0.6 hosted grammar engine

The extension supports HTTP loopback or HTTPS origins through a shared endpoint validator. Hosted consent is bound to the exact origin; endpoint changes cannot reuse the old token. Pairing remains restricted to trusted extension pages. Permission and consent are rechecked before draft transmission. Serialized writes and a configuration epoch prevent late pairing/check results from re-enabling a disconnected service. Token values never appear in redacted status.

The container supervises Java and the Node gateway. Cloud mode fails before startup without a configured secret and exact hostname list. Platform PORT is supported; Java remains internal. HTTPS terminates at the platform ingress. Only boolean /livez and /readyz probes bypass authentication; /health and /check require a constant-time token match and allowed Host. Forwarded Host/IP headers are not trusted. Readiness probes are coalesced/cached; the private-pilot quota is shared per replica and the Azure template caps replicas at one.

Azure Bicep provisions ACR, managed identity/AcrPull, an environment and an HTTPS Container App. A separate manual workflow uses GitHub OIDC; validation on PR/push does not deploy. The runtime token is a deployment secret, and no client-side cloud credential is bundled. This is a private pilot without individual user identities. See deploy/README.md and CLOUD_TEST_RESULTS.md for configuration and evidence.
