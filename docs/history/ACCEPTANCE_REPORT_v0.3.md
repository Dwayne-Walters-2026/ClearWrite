# ClearWrite 0.3 — acceptance report

Verified on 2 December 2026 against the [shared test specification](https://chatgpt.com/share/6b10a392-77a0-83ea-abf0-41d4be52e73e).

**20/20 supplied input/expected-correction pairs passed**, including exact error types and Chromium editor acceptance/undo. **112 automated checks passed** (10 original engine, 7 settings/background, 71 acceptance/variant/negative tests, 24 browser tests). One browser test loops over all 20 supplied examples; it is counted once in the 112, not as 20 separate browser tests.

The shared intentionally correct British-English technical passage produced **zero suggestions**. The shared verbose passage produced only optional clarity/conciseness advice. The shared email has separate grammar and optional tone findings. Tests of the comprehensive passage cover independent error families; no canonical corrected full passage was supplied, so this report does not invent one as an acceptance target. British collective agreement and valid singular “none ... has” are preserved.

## Exact supplied examples

| ID | Category | Input | Expected correction offered | Result / mode |
| --- | --- | --- | --- | --- |
| U01 | Spelling | Please accomodate the request. | Please accommodate the request. | PASS — correction |
| U02 | Subject–verb agreement | The employees is working. | The employees are working. | PASS — correction |
| U03 | Homophones | Their going to the meeting. | They're going to the meeting. | PASS — correction |
| U04 | Apostrophe | The companys policy is outdated. | The company's policy is outdated. | PASS — correction |
| U05 | Verb tense | Yesterday, I go to work. | Yesterday, I went to work. | PASS — correction |
| U06 | Double negative | I don't have no information. | I don't have any information. | PASS — correction |
| U07 | Redundancy | Please repeat that again. | Please repeat that. | PASS — optional improvement |
| U08 | Article usage | He is an university student. | He is a university student. | PASS — correction |
| U09 | Capitalisation | The meeting is on monday. | The meeting is on Monday. | PASS — correction |
| U10 | Punctuation | However we cannot proceed. | However, we cannot proceed. | PASS — correction |
| U11 | Word choice | This will effect productivity. | This will affect productivity. | PASS — review meaning |
| U12 | Comparative | This solution is more better. | This solution is better. | PASS — correction |
| U13 | Pronoun agreement | They completed his assignments. | They completed their assignments. | PASS — review meaning |
| U14 | Preposition | We discussed about the issue. | We discussed the issue. | PASS — correction |
| U15 | Parallelism | She enjoys reading, writing and to swim. | She enjoys reading, writing and swimming. | PASS — correction |
| U16 | Word spacing | This is alot of work. | This is a lot of work. | PASS — correction |
| U17 | Modal verb | You should of called me. | You should have called me. | PASS — correction |
| U18 | Sentence fragment | Because the system was unavailable. | We stopped because the system was unavailable. | PASS — review meaning |
| U19 | Run-on sentence | The server failed we restarted it. | The server failed, so we restarted it. | PASS — review meaning |
| U20 | Misplaced modifier | Walking to work, the rain soaked my clothes. | While I was walking to work, the rain soaked my clothes. | PASS — review meaning |

## Meaning and optional advice

- U11: “effect” can mean bring about; “affect” means influence. Confirm the intended meaning.
- U13: “They completed his assignments” may already be grammatical. Changing the pronoun changes who owns the work.
- U18: the sample completion adds “We stopped”; accept it only if that action is accurate.
- U19: “so” asserts consequence. A full stop is another possible repair if that relation is not intended.
- U20: the rewrite assumes the first-person author was walking.
- U07: removing “again” is optional conciseness advice.

All five meaning-sensitive alternatives require individual use and are excluded from Apply safe fixes. Optional clarity, tone and dialect suggestions are also excluded. “Departments overall performance” in the long passage is separately flagged for ownership/number review, rather than silently choosing between department’s and departments’.

## Shared 25-item checklist

“Fixture pass” means demonstrated on the named local examples; it is not a universal or installed-browser certification. Twenty-three items have fixture evidence and two remain pending.

| Criterion | Status | Evidence / scope |
| --- | --- | --- |
| Detect spelling errors | Fixture pass | U01; exact UI correction and undo |
| Detect grammatical errors | Fixture pass | Agreement, tense, modal and other supplied constructions |
| Detect punctuation errors | Fixture pass | U10 plus comma-splice checks |
| Detect capitalisation errors | Fixture pass | U09 and weekday variants |
| Suggest clarity improvements | Fixture pass | Shared clarity passage; optional advice only |
| Suggest conciseness improvements | Fixture pass | Shared clarity passage and redundancy cases |
| Suggest professional tone improvements | Fixture pass | Shared email; optional professional-tone advice |
| Provide explanations for corrections | Fixture pass | All 20 cases require nonempty contextual explanations |
| Highlight the exact incorrect text | Fixture pass | Exact UTF-16 offsets plus inline-mark/scroll fixtures |
| Apply individual corrections | Fixture pass | All 20 cases accepted through Chromium editor UI |
| Apply all compatible corrections | Fixture pass | Plain and rich current safe-fix sets, with batch undo |
| Dismiss individual suggestions | Fixture pass | Ignore/dictionary browser regression |
| Undo applied corrections | Fixture pass | All 20 editor cases, two sequential edits and bulk undo |
| Preserve original formatting | Fixture pass | Bold content and multiple rich-text nodes; split formatting refused |
| Preserve technical terms and acronyms | Fixture pass | Zero findings on supplied correct technical passage |
| Respect selected English dialect | Fixture pass | GB/US word families, software program, preference persistence |
| Avoid false positives | Fixture pass | Supplied correct passage and valid near-neighbours; finite scope |
| Detect errors while typing | Fixture pass | Keyboard insertion and debounce browser fixture |
| Detect errors in pasted text | Fixture pass | Multiline insertFromPaste event fixture; native real-site paste still merits pilot |
| Handle multiple errors within a sentence | Fixture pass | Shared passages and multi-issue offset/bulk fixtures |
| Support multiline text | Fixture pass | Plain fields, rich blocks/BRs and UTF-16 test |
| Support Gmail and Outlook web editors | PENDING | No authenticated real-editor test; generic contenteditable is not certification |
| Support standard HTML input fields | Fixture pass | Text inputs, controlled input notifications and textareas |
| Support contenteditable elements | Fixture pass | Conservative same-node editing with formatting/undo checks |
| Operate consistently in Chrome and Edge | PENDING | Editor tested in Chromium 143; installed Chrome/Edge lifecycle still needs pilot |

## Reproduce and inspect

Load the updated unpacked extension, refresh existing tabs, then choose **Run acceptance tests** from its popup. The local report is `qa.html`; the practice editor can load each individual case or shared passage. Tests use default British English and an empty dictionary; deliberately disabling a category or adding a test typo to the dictionary changes interactive findings.

Developer commands: `npm install`, `npm test`, `npx playwright install chromium`, then `npm run test:browser`. Browser regressions instrument the shadow root for inspection and load scripts into local fixtures. Chrome API tests use mocks. See VALIDATION.md for the environment and COMPATIBILITY.md for the real-browser pilot. No language service is connected, and passing this finite set does not establish unrestricted grammar quality.
