# Start your self-hosted LanguageTool service

## Requirements and two launch paths

Run this on the same computer as Chrome/Edge. You need **either Docker with Compose**, or **Java 21, Node.js 20+ and Maven 3.9+**. The first build downloads about 245 MiB of Maven dependencies plus any runtime/container images. Java is started with a 768 MiB maximum heap; allow additional runtime overhead. After dependencies are installed, checks need no Internet or cloud account.

### Docker Compose (configuration supplied, not executed here)

From this directory:

```sh
docker compose up --build -d
docker compose exec grammar cat /app/state/pairing-token
```

Keep the token private; enter it in the extension's Settings. The service persists the token in a named local volume. The host port is bound to 127.0.0.1, not published to the network. Use `docker compose stop` when no longer needed.

### Native Java/Node (backend tested on Linux)

On Linux/macOS:

```sh
./start.sh
```

On Windows PowerShell, with the prerequisites in PATH:

```powershell
.\start.ps1
```

The Windows launcher is supplied but has not been run on Windows. If scripts are restricted by your device policy, ask your administrator or run the explicit build/start commands below; no policy change is required by this package.

Manual build/start from this directory:

```sh
mvn -B -q org.apache.maven.plugins:maven-dependency-plugin:3.8.1:copy-dependencies -DoutputDirectory=target/lib
node start.mjs
```

A random token is created once in `.state/pairing-token`. Open that file locally to copy it into the installed extension. The terminal reports its path, never its value. Stop with Ctrl+C. Ports 8081 (engine) and 8765 (paired gateway) must be free. The gateway is localhost-only by default; this package does not set up Internet hosting, multi-user identity, TLS certificates or a public endpoint.

## Pair the extension

Open extension Settings, enter `http://127.0.0.1:8765`, paste the local token, and tick Enable local grammar requests. Automatic checking is optional and off by default. Save and allow local-service access when prompted. Reload already-enabled website tabs. Click Check full grammar, or type and pause if automatic mode is enabled.

The extension supports loopback endpoints only in this release. A server on a different computer needs a separate managed deployment design; changing a URL to a public host is intentionally rejected.

## HTTP contract

Every route requires `Authorization: Bearer <pairing-token>`.

- `GET /health`: verifies the local LanguageTool instance and returns readiness, supported English variants and the character cap.
- `POST /check`: JSON `{ "text": "She has went to the meeting.", "language": "en-GB" }`. Returns LanguageTool software metadata, matches, elapsed time and truncation status. Error responses contain generic messages without the draft.

No CORS wildcard is granted. The background worker sends requests with its optional host permission; arbitrary website JavaScript cannot read the pairing token. Limits: 20,000 text characters, 100,000 request bytes, 2 concurrent checks, 90 requests/client/minute, 20-second upstream timeout, 200 returned matches. The extension refuses truncated output and reports failure.

LanguageTool's internal localhost port is not exposed by Docker. The native engine also binds locally. The gateway is not a complete shared/public service access-control system. Docker and Windows startup remain validation tasks for the target machine.

## Version and provenance

Pinned LanguageTool 6.6 and official Maven artifacts. All language modules are included by the server dependency because the standard server initialises multilingual identification; the ClearWrite gateway intentionally exposes only en-GB/en-US. A fixed variant is sent, so automatic language identification is not relied on. Cloud-only AI rules, synonyms and a general-purpose rewrite model are not part of this engine.

The live benchmark used real LanguageTool 6.6 responses (`premium: false`), not mocked grammar output. See `../tests/service-results/dependency-inventory.json` for tested JAR hashes, `live-results.json` for all case outcomes and `raw-provider-responses.json` for synthetic request/response evidence. The 70-case source answer key is retained in `../tests/set02/`.

Source references:
- https://dev.languagetool.org/http-server
- https://dev.languagetool.org/public-http-api (automated use belongs on your own instance, not the free public endpoint)
- https://repo.maven.apache.org/maven2/org/languagetool/languagetool-server/6.6/

Runtime JARs are not redistributed in the extension ZIP. Maven downloads the dependencies and their license metadata. See THIRD_PARTY.md.
