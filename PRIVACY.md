# ClearWrite 0.5 privacy

Offline checks run in the browser. If you explicitly enable the paired local grammar service, clicking Check full grammar sends the eligible field's text to the service on the same computer. Optional automatic mode sends it after typing pauses; it is off by default. Recognised quotes, code, URLs, emails, technical acronyms and dictionary tokens are masked with length-preserving spaces before transmission. This is finite pattern recognition, not guaranteed identification of all sensitive material.

The local gateway forwards requests to your local LanguageTool instance. This release accepts localhost/127.0.0.1 endpoints only; it does not send drafts to a cloud provider. The gateway does not log request bodies. The supervised Java process's standard output/error is not persisted. Drafts and grammar results are not stored by operational ClearWrite code. The package's benchmark reports contain synthetic tests, not live browsing drafts.

The extension stores preferences, dictionary words and site choices in extension-local storage. Pairing origin, enabled/automatic flags and the pairing token are stored separately with trusted-context storage access. Website content scripts receive only redacted status, never the token. Requests are made by the extension background worker. Disabling the service stops new checks; forgetting it deletes the saved browser token. The server's token remains in its local state file/volume until the owner changes it.

Site exclusions and common sensitive-field exclusions still apply. ClearWrite cannot infer every sensitive free-text field; exclude a site or use data-clearwrite="off" where appropriate. Browser host access to the local service is optional and explicitly requested during setup. Existing website activation remains click-to-enable unless the user chooses per-site automatic activation.

No account, telemetry, analytics or paid cloud API is configured. A future remote/public hosting feature would need an independent identity, TLS, retention and deployment design. This release is for a local self-hosted service.
