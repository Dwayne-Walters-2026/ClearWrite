# ClearWrite 0.5 — actual grammar-service results

Real backend: **LanguageTool 6.6, premium=false**, through the authenticated local gateway. **295 actual requests** were made for the saved benchmark; entirely masked text skipped the provider. Synthetic test inputs and raw responses are included.

| Dataset | Passed | Total | Unmet reference targets |
| --- | ---: | ---: | ---: |
| Existing rigorous suite | 145 | 151 | 6 |
| New 70-case answer key | 55 | 70 | 15 |
| Combined | 200 | 221 | 21 |

These are ClearWrite-plus-LanguageTool integration results, not LanguageTool-only scores. Local guards and supported offline fixes contribute. Source/rule IDs are recorded. Detailed subtype labels are not forced to match the old local taxonomy; classification and expected corrected output still matter. Set-02 comparisons allow expanded contractions, neutral punctuation alternatives, non-mandatory formal variation and explicit ownership review.

One strict mismatch is an acceptable grammatical alternative: “He explained to me the process” instead of “He explained the process to me”. It is retained as a reference mismatch. Other failures include missed grammar, partial corrections and missing optional advice.

## Every unmet reference target

| ID | Input | Observed bulk output | Reference / expected behaviour |
| --- | --- | --- | --- |
| R136 | The report, which the directors reviewed, were approved. | The report, which the directors reviewed, were approved. | The report, which the directors reviewed, was approved. |
| R137 | She asked where was the server. | She asked where was the server. | She asked where the server was. |
| R140 | The system was repaired yesterday, he tested it. | The system was repaired yesterday, he tested it. | The system was repaired yesterday. He tested it. |
| R141 | We have been work on this since Monday. | We have been work on this since Monday. | We have been working on this since Monday. |
| R142 | He explained me the process. | He explained to me the process. | He explained the process to me. |
| R144 | She prevented me to enter. | She prevented me to enter. | She prevented me from entering. |
| TC-006 | We received three equipments yesterday. | We received three equipments yesterday. | We received three pieces of equipment yesterday. |
| TC-010 | The officer asked me where was the file. | The officer asked me where was the file. | The officer asked me where the file was. |
| TC-012 | She is responsible for reviewing, approving and to publish the reports. | She is responsible for reviewing, approving and to publish the reports. | She is responsible for reviewing, approving and publishing the reports. |
| TC-013 | One of the applications were unavailable. | One of the applications were unavailable. | One of the applications was unavailable. |
| TC-021 | Please ensure that your available tomorrow. | Please ensure that your available tomorrow. | Please ensure that you are available tomorrow. |
| TC-023 | We cannot except the incomplete application. | We cannot except the incomplete application. | We cannot accept the incomplete application. |
| TC-025 | The manager gave us some useful advise. | The manager gave us some useful advise. | The manager gave us some useful advice. |
| TC-026 | The migration failed, the team restored the backup. | The migration failed, the team restored the backup. | The migration failed; the team restored the backup. |
| TC-027 | Did the supplier submit the quotation. | Did the supplier submit the quotation. | Did the supplier submit the quotation? |
| TC-030 | The directors has recieve there reports, however the findings was incomplete. | The directors have received their reports, however the findings was incomplete. | The directors have received their reports; however, the findings were incomplete. |
| TC-032 | Its neccessary to ensure that each application have a valid licence. | It's necessary to ensure that each application have a valid licence. | It’s necessary to ensure that each application has a valid licence. |
| TC-035 | A decision was made by the committee to postpone the meeting. | A decision was made by the committee to postpone the meeting. | The committee decided to postpone the meeting. |
| TC-036 | Please provide your response as soon as you possibly can. | Please provide your response as soon as you possibly can. | Please respond as soon as possible. |
| TC-037 | I want you to send the report today. | I want you to send the report today. | Please send the report today. (Tone only; preserve deadline.) |
| TC-064 | Dear Team, /  / The meeting have been postponed. /  / Regards, / ICT Department | Dear Team, /  / The meeting have been postponed. /  / Regards, / ICT Department | Change have to has; preserve all line breaks. |

## Operational evidence

273 implementation regression tests pass. Four additional live browser flows pass: real grammar correction, dictionary/bulk/undo, stale results discarded and local fallback after service shutdown. Browser transport uses a test bridge rather than actual installed-extension runtime messaging. Authentication/token/exclusion behaviour is separately exercised by worker tests. The grammar backend in the live benchmark and live UI flows is real, not a mock.

Open Full_Service_Test_Report.html for every input, target, observed output, finding and raw rule ID. The original 70-row CSV key and input file are retained under tests/set02. Saved results and raw responses are under tests/service-results.

Cloud-only AI rules are not included in the chosen self-hosted engine. Installed Chrome/Edge permissions/lifecycle, actual Gmail/Outlook editors, Docker build and Windows launcher remain unverified. This finite development dataset is not a general-English accuracy claim or universal meaning-preservation guarantee. Pair and run the service locally before using full checks.
