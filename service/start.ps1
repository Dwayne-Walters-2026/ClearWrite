$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Get-Command java -ErrorAction SilentlyContinue)) { throw 'Install Java 21 first.' }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Install Node.js 20 or later first.' }
if (-not (Test-Path 'target/lib/languagetool-server-6.6.jar')) {
 if (-not (Get-Command mvn -ErrorAction SilentlyContinue)) { throw 'Install Maven 3.9+ for the initial download, or use Docker Compose.' }
 & mvn -B -q 'org.apache.maven.plugins:maven-dependency-plugin:3.8.1:copy-dependencies' '-DoutputDirectory=target/lib'
 if ($LASTEXITCODE -ne 0) { throw 'Dependency download failed.' }
}
& node start.mjs
