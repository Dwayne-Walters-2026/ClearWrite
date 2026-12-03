import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

// A fake CLI tests process arguments/secret handling; it does not provision Azure.
function run(patch = {}, fail = false) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clearwrite-deploy-'));
  const log = path.join(dir, 'calls.jsonl');
  fs.writeFileSync(path.join(dir, 'az'), `#!/usr/bin/env node
const fs=require('node:fs'),a=process.argv.slice(2),out={args:a},fileArg=a.find(x=>x.startsWith('@'));
if(fileArg){const file=fileArg.slice(1);const p=JSON.parse(fs.readFileSync(file)).parameters;out.file=file;out.mode=fs.statSync(file).mode&511;out.tokenMatches=p.serviceToken.value===process.env.CLEARWRITE_SERVICE_TOKEN;out.parameters={...p,serviceToken:{value:'[redacted]'}};}
fs.appendFileSync(process.env.TEST_CLI_LOG,JSON.stringify(out)+'\\n');
if(a[0]==='acr'&&process.env.TEST_BUILD_FAIL==='1')process.exit(1);
if(a.includes('clearwrite-engine'))console.log('https://grammar.example.test');
`, {mode: 0o755});
  const env = {...process.env, PATH: dir + path.delimiter + process.env.PATH, AZURE_RESOURCE_GROUP: 'clearwrite-test', AZURE_LOCATION: 'eastus',
    AZURE_REGISTRY_NAME: 'clearwritetestacr', AZURE_APP_NAME: 'clearwrite-grammar', CLEARWRITE_MIN_REPLICAS: '0',
    CLEARWRITE_SERVICE_TOKEN: 'synthetic-deployment-token-1234567890', CLEARWRITE_IMAGE_TAG: 'a'.repeat(40), TEST_CLI_LOG: log, TEST_BUILD_FAIL: fail ? '1' : '0', ...patch};
  const result = spawnSync('bash', ['deploy/azure/deploy.sh'], {env, encoding: 'utf8'});
  const calls = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').map(JSON.parse) : [];
  fs.rmSync(dir, {recursive: true, force: true});
  return {result, calls, token: env.CLEARWRITE_SERVICE_TOKEN};
}
test('deployment builds with service context, secure parameter file, and returns only the configured origin', () => {
  const {result, calls, token} = run(); assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'https://grammar.example.test');
  assert.ok(!JSON.stringify(calls).includes(token)); assert.ok(!result.stderr.includes(token));
  const build = calls.find(c => c.args[0] === 'acr'); assert.equal(build.args[build.args.indexOf('--file') + 1], 'Dockerfile'); assert.ok(build.args.includes('service'));
  const app = calls.find(c => c.args.includes('clearwrite-engine'));
  assert.equal(app.mode, 0o600); assert.equal(app.tokenMatches, true); assert.equal(app.parameters.minReplicas.value, 0);
  assert.equal(fs.existsSync(app.file), false); // trap removes the temporary secret file
  assert.ok(calls.findIndex(c => c.args.includes('clearwrite-registry')) < calls.indexOf(build));
  assert.ok(calls.indexOf(build) < calls.indexOf(app));
});
test('failed image build stops before deploying the application', () => {
  const {result, calls} = run({}, true); assert.notEqual(result.status, 0); assert.ok(!calls.some(c => c.args.includes('clearwrite-engine')));
});
for (const patch of [{CLEARWRITE_SERVICE_TOKEN: ''}, {AZURE_REGISTRY_NAME: 'bad/name'}, {CLEARWRITE_IMAGE_TAG: 'latest'}, {CLEARWRITE_MIN_REPLICAS: '5'}]) {
  test('invalid deployment input is rejected before calling Azure: ' + Object.keys(patch)[0], () => {
    const {result, calls} = run(patch); assert.notEqual(result.status, 0); assert.equal(calls.length, 0);
  });
}
