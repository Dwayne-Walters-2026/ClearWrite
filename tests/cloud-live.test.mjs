import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {smoke} from '../service/smoke.mjs';

test('real Java engine, cloud-mode supervisor, ingress hostname, authentication and shutdown', {timeout: 90000}, async () => {
  const token = 'synthetic-cloud-live-token-abcdefghijklmnopqrstuvwxyz';
  const child = spawn(process.execPath, ['service/start.mjs'], {env: {...process.env, CLEARWRITE_MODE: 'cloud', CLEARWRITE_SERVICE_TOKEN: token, CLEARWRITE_ALLOWED_HOSTS: 'grammar.example.test', PORT: '18765', CLEARWRITE_PORT: '18765'}, stdio: ['ignore', 'pipe', 'pipe']});
  let logs = '', exited = false; child.stdout.on('data', b => logs += b); child.stderr.on('data', b => logs += b); child.on('exit', () => exited = true);
  const exit = once(child, 'exit');
  try {
    let ready = false;
    for (let i = 0; i < 160 && !exited; i++) {
      try { if ((await fetch('http://127.0.0.1:18765/readyz', {signal: AbortSignal.timeout(500)})).ok) { ready = true; break; } } catch {}
      await new Promise(r => setTimeout(r, 250));
    }
    assert.equal(ready, true, logs);
    const results = await smoke('http://127.0.0.1:18765', token, {host: 'grammar.example.test'});
    assert.equal(results.length, 6);
    assert.ok(!logs.includes(token)); assert.ok(!logs.includes('accomodate'));
    child.kill('SIGTERM');
    const [code] = await Promise.race([exit, new Promise((_, reject) => { const t = setTimeout(() => reject(Error('Shutdown exceeded 8 seconds.')), 8000); t.unref(); })]);
    assert.equal(code, 0);
    await assert.rejects(() => fetch('http://127.0.0.1:18765/livez'));
    // A stopped supervisor must also release the JVM's listening port.
    await assert.rejects(() => fetch('http://127.0.0.1:8081/v2/languages'));
    console.log(JSON.stringify({scope: 'Real Java LanguageTool 6.6; cloud mode over local HTTP simulating TLS ingress Host. Azure TLS is not exercised.', results}));
  } finally { if (!exited) child.kill('SIGKILL'); }
});
