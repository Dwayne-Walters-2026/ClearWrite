# 0.6.0 — hosted grammar engine support

Added Azure Container Apps infrastructure, managed-identity image pulls, a manual OIDC deployment workflow and container validation. The gateway supports exact cloud hostnames, runtime secrets, platform ports and infrastructure probes while keeping local startup available. The extension pairs with HTTPS services after explicit text-sharing consent; endpoint changes require new consent and token, with redirect rejection, permission rechecks and guarded configuration writes. Updated privacy disclosures and supplied cloud, worker, browser-settings and real-engine startup tests. Linguistic rules and the v0.5 benchmark score are unchanged. See CLOUD_TEST_RESULTS.md and deploy/README.md.

# 0.5.0 — real self-hosted LanguageTool integration

Added a paired local grammar gateway, LanguageTool build/start/Docker configuration, trusted background-worker transport, opt-in manual/automatic full checks, masking and normalisation, stale-response checks, health/status and failure fallback. Added 70-case answer-key fixtures, 221-case live reference results, raw engine responses, gateway/worker regressions and real-engine browser checks. Existing icon and meaning guards retained.

Self-hosted LanguageTool 6.6 is real and broader than local rules, but excludes cloud-only AI rules. Combined reference score: 200/221, with 21 unmet targets retained. Supplied Docker/Windows configuration and installed Chrome/Edge/Gmail/Outlook still need target-machine validation.

# 0.4.0 — meaning-first classification and rigorous evidence

Added a 151-case baseline/current behavioural suite and an honest failure report. Fixed 51 previously failing checks in this corpus; nine broader grammar constructions remain unsupported. Optional advice is distinct from errors. Meaning-uncertain findings now expose no replacement and are blocked at engine/adapter/UI levels. Valid ownership, literal text, selected names, quantities and scope are preserved in the tested cases. Added grammar constructions and guardrails for subjunctives, singular heads, comparatives and conditional “however”.

Retired six earlier expected outcomes rather than force meaning-changing rewrites. Added the supplied CW/pen/checkmark icon as size-only PNG variants and application/panel branding. No permission expansion or external language service. Real installed Chrome/Edge and Gmail/Outlook validation remains pending.

# 0.3.0 — 2 December 2026

Added the user's 20 acceptance examples and shared test passages, broader grammar and punctuation patterns, specific error types, separated optional tone/conciseness advice, meaning-review labels, British/American preferences, safe bulk fixes with batch undo and an interactive local acceptance report.

Context-dependent alternatives remain excluded from bulk fixes. Fixed a conflict between singular subject-head and nearby plural agreement rules; preserved valid British collective agreement and software uses of “program”. Added variant, negative and browser UI regression coverage, including all 20 exact examples and undo.

Gmail/Outlook and installed Chrome/Edge consistency remain unverified. The engine remains a finite offline rule set.

# 0.2.0 — 2 December 2026

Added conservative rich-text editing, inline issue marks, latest-correction undo, dictionary, check preferences, site exclusions, opt-in automatic activation, a redesigned practice editor and settings page.

Expanded the small typo list, preserved uppercase corrections, kept indentation, stopped repeated-word checks crossing paragraph boundaries, improved issue overlap handling and added draft/markup guards. Fixed a case where native editing without a beforeinput event could bypass a site's cancellation handler by adding an explicit cancellable preflight.

Added Node and Chromium browser regression suites. Actual Chrome/Edge extension lifecycle and third-party editor validation remain release gates.
