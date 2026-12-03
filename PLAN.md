# ClearWrite delivery plan — updated for 0.3

## Objective
Improve drafts directly in the browser with visible explanations, user-controlled edits and conservative data handling. Chrome and Microsoft Edge desktop are the initial targets. Existing checks are dialect-neutral rules that retain British spellings such as “colour” and “organise”; comprehensive British-English checking requires a language engine.

## Phase 1 — offline concept: delivered in 0.1
Manual page activation, rule engine, suggestion panel and practice editor. No text transmission or draft storage.

## Phase 2 — editor foundations: implemented in 0.2, pilot validation pending
- Shared plain-text/rich-text adapter with DOM offset mapping, paragraph/BR boundaries and protected-child exclusions.
- Formatting-preserving single-node rich-text corrections; cross-format suggestions require manual editing.
- Inline marks in the active field, field scroll/resize handling, explicit corrections and latest-correction undo.
- Stale draft/markup checks, editability rechecks, composition handling and cancellable beforeinput preflight.
- Personal dictionary, check-category and mark preferences.
- Site exclusions and optional per-site automatic activation with runtime permission requests and persistent script registration.
- Extension-local preferences; no drafts saved, analytics or network requests.

Remaining phase-2 validation: install/reload on actual Chrome and Edge, grant/deny/revoke site permission, persistent activation after restart, keyboard/screen-reader review, and pilot editing on selected real sites. Gmail and Outlook remain separate compatibility investigations. Cross-node rich-text replacement and Google Docs remain out of scope for this conservative adapter.

## Acceptance expansion — delivered in 0.3
The user's 20 examples now have exact proposed-correction and error-type tests plus browser UI/undo coverage. The shared longer passages, correct technical passage and dialect pairs are regression fixtures. Added grammar/punctuation constructions, professional-tone and conciseness advice, British/American preference, conservative safe bulk fixes with undo and a local QA report. Meaning-dependent alternatives remain review-only. Variants and correct near-neighbours are tested to avoid merely matching the supplied sentences.

Two checklist areas remain explicitly pending: real Gmail/Outlook web-editor testing, and consistent installed-extension operation in desktop Chrome/Edge. The broader linguistic coverage still needs a full grammar engine; a finite benchmark pass is not evidence of universal accuracy.

## Phase 3 — comprehensive language engine: next development track
1. Define supported writing contexts, dialects and deployment model. Proposed initial dialect: British English for professional writing.
2. Build a labelled benchmark of errors and correct sentences, including Jamaican names, public-sector terminology and project/governance language. Measure precision, recall, false corrections and latency; do not use real confidential drafts.
3. Evaluate a licensed grammar engine against a self-hosted option and a server-side AI gateway. Record current pricing, licences, hosting region, retention, model performance and projected usage before selecting a provider. No provider has been selected or connected.
4. Design the gateway: server-owned secrets, authentication, request quotas, timeout/cancellation, input limits, redacted operational logs and a provider interface. Use draft revisions to discard late responses. No API secrets in the extension.
5. Add explicit opt-in and a visible explanation of exactly what text leaves the browser. Send only necessary text; honour site exclusions. Keep offline checks available when the service fails.
6. Implement richer grammar, context-aware spelling and optional tone/rewrites, with reviewable diffs and independent accept/reject. Never silently replace a whole draft.
7. Run the benchmark and a limited pilot before describing the extension as a comprehensive writing assistant.

## Phase 4 — release and operation
- Complete the Chrome/Edge compatibility matrix, site regression tests, accessibility review and performance checks.
- Review dependencies, permission justifications, privacy policy, local data deletion and future server retention controls.
- Prepare icons, store listing, screenshots, support information and signed release process.
- Publish through the user's Chrome Web Store and Edge Add-ons accounts after release approval. No store submission or public release has happened.
- Consider accounts, subscriptions, organisation dictionaries and managed deployment only after language quality and demand are established.

## Release gates
All automated tests pass; actual extension smoke tests recorded on both browsers; no stale or unsolicited edits; formatting/undo behaviour confirmed for supported editors; privacy and accessibility checks complete; supported sites and limits disclosed.

## Planning range
Indicative effort for one experienced developer: 1–2 weeks for pilot hardening and phase-2 validation, followed by 4–8 weeks for a selected language engine, gateway, targeted editor integrations and pilot. Broader compatibility and store reviews add time. These are planning ranges, not commitments. Provider and hosting costs remain undecided until language-service usage is specified.

## 0.4 meaning-first test gate

The new authored 151-case suite reports 142 passes and 9 failures; the older exact 20-output gate is superseded where its expected answer changed meaning. Continue from the nine visible grammar coverage gaps, expand an independently reviewed/held-out corpus, and measure false positives and unsafe proposals separately from missed errors before claiming comprehensive quality. Manual review with no replacement is preferred to inventing an actor, action, causal link or owner. Complete installed Chrome/Edge, Gmail/Outlook and accessibility pilots. The supplied icon is bundled, with actual installation appearance still needing review.

## 0.5 self-hosted service delivered

Selected provider: self-hosted LanguageTool. Local gateway, authenticated extension integration, opt-in full checks and live corpus evidence are implemented. 200 of 221 reference cases pass; 21 targets remain unmet (including a valid alternative that fails exact reference wording). Continue from these recorded misses and a separate independent/held-out corpus. Verify Docker/Windows and actual installed Chrome/Edge/Gmail/Outlook flows. Cloud-only AI language rules are not included; no paid cloud account, public hosting or subscription has been provisioned.
