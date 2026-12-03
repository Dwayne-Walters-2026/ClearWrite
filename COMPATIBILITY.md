# Compatibility and pilot checklist — 0.4

| Surface / feature | Evidence | Status |
| --- | --- | --- |
| Legacy 20 examples | Six outcomes explicitly revised for meaning preservation; original targets retained | Current policy tested |
| Shared correct technical passage | Engine and Chromium UI | Zero suggestions |
| Bulk plain/rich corrections and undo | Chromium fixtures | Passed; optional/review-only advice excluded |
| British/American preference | Engine, settings persistence and UI | Passed on supplied families |
| Plain textarea corrections and undo | Chromium 143 automated fixture | Passed |
| Contenteditable bold word correction and undo | Chromium 143 automated fixture | Passed; same-node edits only |
| Blocks, BRs and contenteditable=false children | Chromium 143 automated fixture | Passed |
| React 18.3.1 controlled textarea | Correction persisted after a React rerender | Passed for this fixture |
| Stale suggestions / changed drafts | Chromium automated fixture | Passed |
| Composition events / sensitive input exclusions | Chromium automated fixtures | Passed; not a full OS IME or privacy audit |
| Visual marks and textarea scrolling | Chromium automated fixture | Passed |
| Personal dictionary and categories | Browser UI and unit tests | Passed |
| Site-permission gating, revocation, registration and exclusions | Mock Chrome API tests | Passed in mock; real-browser pilot pending |
| Chrome desktop installed extension | Not exercised with a full extension-capable browser | Manual check pending |
| Microsoft Edge desktop | Not available in this environment | Manual check pending |
| Gmail / Outlook compose | No authenticated application test | Unverified |
| Google Docs / canvas editors | Needs a separate adapter | Unsupported |
| Cross-origin frames / shadow-root editors | No adapter or injection support | Unsupported |
| Comprehensive grammar / unrestricted AI rewriting | No language service connected | Not implemented; limited rules and explicit sample rewrites only |

## Manual pilot before distribution
1. Install the unpacked extension in desktop Chrome and Edge; open the popup and practice editor. Confirm Settings works and dictionary choices persist after restarting the browser.
2. Test manual activation on a normal HTTPS site: typing, accept, ignore, dictionary, undo, Escape, pause/re-enable and refreshing the page. Confirm no duplicate panels after repeated activation.
3. Grant automatic access to one test site. Reload/restart and verify activation only for enabled origins. Deny the request on a second site and confirm no automatic registration. Revoke permission from browser settings and check the site disappears from automatic preferences.
4. Exclude a running site; confirm its assistant stops immediately and remains stopped on reload. Remove the exclusion and manually enable it again.
5. Test a deliberately marked sensitive field and a disabled/read-only field. Confirm no draft text is retained in extension storage or sent over the network.
6. On each proposed supported editor, verify formatting, caret position, native undo/redo, app state after rerender, scrolling/zoom, composition with an actual IME, keyboard navigation and a screen reader. Record browser versions and results.
7. Verify the extension handles restricted browser pages and unsupported editors without changing text. Treat any unintended edit as a release blocker.

The full 151-case suite has 9 visible unsupported grammar constructions. The supplied icon is validated as local PNG assets and extension-page branding; installed-toolbar rendering is pending.

## 0.5 additions

Live real-engine UI checks pass for grammar, dictionary/bulk/undo, stale results and service outage. Gateway and trusted worker paths have independent automated tests. Manual/automatic service setup is opt-in; remote hosting is not implemented. The service runtime was built/run directly with Java/Node on Linux; Docker and Windows launch paths remain unexecuted. Full live corpus: 200/221 reference targets reached, with failures retained. The existing offline-policy results above do not describe the full-service benchmark.
