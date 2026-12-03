# ClearWrite 0.6 privacy

Offline checks run in the browser. Full checks send the eligible field's text to the service you configure: HTTP localhost/127.0.0.1 on this computer, or an HTTPS hosted service. Hosted pairing requires explicit consent to send text off the computer and optional access to that hostname. Automatic full checking is off by default; if enabled, it sends eligible text after typing pauses.

Recognised quotes, code, URLs, emails, technical acronyms and dictionary tokens are masked with length-preserving spaces before transmission. This is finite pattern recognition and cannot identify every sensitive detail. Choose a service you trust and exclude sensitive sites. Common sensitive-field exclusions still apply.

The gateway forwards eligible text to its configured LanguageTool engine. Operational ClearWrite code does not store drafts/results or log request bodies. The supervised Java process's standard output/error is discarded. Azure ingress terminates TLS; the supplied template disables application log export and creates no log workspace. Cloud infrastructure processes traffic and may retain platform/security metadata under its own settings and terms. A separately managed host may have different logging and retention policies.

Preferences, dictionary words and site choices are stored in this browser. Pairing origin, token, enabled/automatic flags and consent bound to the hosted origin are stored separately with trusted-context storage access. Content scripts receive redacted status, never the token. The extension worker performs requests without following redirects; remote HTTP, credentials embedded in URLs and non-root paths are rejected. A changed origin requires new consent and a token for that service.

Disable stops new checks and cancels pending work. Forget deletes the browser token; it does not delete the server's secret or undo traffic already sent. The host owner rotates the deployment token separately. Removing a browser permission blocks subsequent full checks. Existing website activation remains click-to-enable unless you choose per-site automatic activation.

No advertising, telemetry, analytics, paid grammar API or individual account system is configured. A hosted pilot uses one shared credential with a shared per-replica quota. Synthetic benchmark reports contain test text, never browsing drafts. Public infrastructure probes expose only a readiness/liveness boolean; grammar and engine metadata require authentication.
