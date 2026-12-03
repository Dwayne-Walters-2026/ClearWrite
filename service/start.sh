#!/usr/bin/env sh
set -eu
cd "$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
command -v java >/dev/null || { echo 'Install Java 21 first.'; exit 1; }
command -v node >/dev/null || { echo 'Install Node.js 20 or later first.'; exit 1; }
if [ ! -f target/lib/languagetool-server-6.6.jar ]; then
 command -v mvn >/dev/null || { echo 'Install Maven 3.9+ for the initial dependency download, or use Docker Compose.'; exit 1; }
 mvn -B -q org.apache.maven.plugins:maven-dependency-plugin:3.8.1:copy-dependencies -DoutputDirectory=target/lib
fi
exec node start.mjs
