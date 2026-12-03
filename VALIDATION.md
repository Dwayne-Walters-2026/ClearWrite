# ClearWrite 0.5 validation

- Implementation regression suite: 273 passed, 0 failed. Includes existing supported checks plus gateway and worker tests for pairing, host restrictions, masking, limits, rate limiting, timeout/error handling, token redaction, exclusions and manual-review priority.
- Real LanguageTool benchmark: 145/151 existing rigorous cases and 55/70 newer answer-key cases reached the declared target. 21 targets remain unmet, including one valid alternative phrasing. 295 actual engine requests are saved with software metadata and raw responses.
- Real-engine browser UI flows: 4 passed (grammar correction, dictionary/bulk/undo, stale results and service outage). The test replaces Chrome runtime messaging with a bridge; the Java engine and gateway are real. Installed-extension permissions are not certified.
- LanguageTool 6.6, Java 21; Chromium 143 local fixtures; React fixture 18.3.1. Self-hosted `premium: false`; no cloud-only AI rules. No public LanguageTool API was used for automated tests.
- Docker and Windows launchers are supplied but not run here. Actual Chrome/Edge install/restart, Gmail/Outlook, native OS IME/paste and assistive-technology validation remain pending.

The main corpus score is not the same as the implementation-test count. Failed reference targets are retained in Full_Service_Test_Report.html and live-results.json. Raw synthetic response evidence and tested dependency hashes are included; runtime JARs, pairing tokens and state files are excluded from the delivered ZIP.
