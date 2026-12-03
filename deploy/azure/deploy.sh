#!/usr/bin/env bash
set -euo pipefail
# Run from the repository root after az login. Do not enable shell tracing.
: "${AZURE_RESOURCE_GROUP:?Set AZURE_RESOURCE_GROUP}"
: "${AZURE_LOCATION:?Set AZURE_LOCATION}"
: "${AZURE_REGISTRY_NAME:?Set a globally unique lowercase registry name}"
: "${CLEARWRITE_SERVICE_TOKEN:?Supply a generated token through a secret, never source control}"
app_name="${AZURE_APP_NAME:-clearwrite-grammar}"
min_replicas="${CLEARWRITE_MIN_REPLICAS:-1}"
image_tag="${CLEARWRITE_IMAGE_TAG:-$(git rev-parse HEAD)}"
[[ "$AZURE_REGISTRY_NAME" =~ ^[a-z0-9]{5,50}$ ]] || { echo 'Invalid registry name.' >&2; exit 1; }
[[ "$app_name" =~ ^[a-z][a-z0-9-]{0,30}[a-z0-9]$ && "$app_name" != *--* ]] || { echo 'Invalid app name.' >&2; exit 1; }
[[ "$image_tag" =~ ^[a-f0-9]{40}$ ]] || { echo 'Image tag must be a full Git SHA.' >&2; exit 1; }
[[ "$min_replicas" == 0 || "$min_replicas" == 1 ]] || { echo 'Minimum replicas must be 0 or 1.' >&2; exit 1; }
node -e 'import("./service/config.mjs").then(m=>m.readConfig({...process.env,CLEARWRITE_MODE:"cloud",CLEARWRITE_ALLOWED_HOSTS:"validation.example"}))'
az account show --output none
az group create --name "$AZURE_RESOURCE_GROUP" --location "$AZURE_LOCATION" --output none
az deployment group create --name clearwrite-registry --resource-group "$AZURE_RESOURCE_GROUP" \
  --template-file deploy/azure/registry.bicep --parameters registryName="$AZURE_REGISTRY_NAME" location="$AZURE_LOCATION" --output none
az acr build --registry "$AZURE_REGISTRY_NAME" --image "clearwrite/grammar:$image_tag" --file Dockerfile service --output none
# Keep the secure parameter out of CLI arguments and deployment output.
umask 077
params_file=$(mktemp)
trap 'rm -f "$params_file"' EXIT
export CLEARWRITE_DEPLOY_APP="$app_name" CLEARWRITE_DEPLOY_TAG="$image_tag" CLEARWRITE_DEPLOY_MIN="$min_replicas"
node --input-type=module - "$params_file" <<'JS'
import fs from 'node:fs';
const e=process.env;
const values={location:e.AZURE_LOCATION,appName:e.CLEARWRITE_DEPLOY_APP,registryName:e.AZURE_REGISTRY_NAME,imageTag:e.CLEARWRITE_DEPLOY_TAG,minReplicas:Number(e.CLEARWRITE_DEPLOY_MIN),serviceToken:e.CLEARWRITE_SERVICE_TOKEN};
fs.writeFileSync(process.argv[2],JSON.stringify({parameters:Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]))}),{mode:0o600});
JS
az deployment group create --name clearwrite-engine --resource-group "$AZURE_RESOURCE_GROUP" \
  --template-file deploy/azure/main.bicep --parameters "@$params_file" --query properties.outputs.serviceOrigin.value --output tsv
