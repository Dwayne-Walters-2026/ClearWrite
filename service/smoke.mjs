import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

// Synthetic inputs only. Never prints a token or an API response containing user text.
export async function smoke(origin, token, extraHeaders = {}) {
  const results = [];
  const get = (path, auth = false) => fetch(origin + path, {headers: {...extraHeaders, ...(auth ? {authorization: 'Bearer ' + token} : {})}, signal: AbortSignal.timeout(25000), redirect: 'error'});
  for (const path of ['/livez', '/readyz']) {
    const r = await get(path); assert.equal(r.status, 200); assert.deepEqual(await r.json(), {ok: true});
    results.push({test: path + ' infrastructure probe', status: 'PASS'});
  }
  assert.equal((await get('/health')).status, 401);
  results.push({test: 'Metadata requires authentication', status: 'PASS'});
  const r = await get('/health', true); assert.equal(r.status, 200);
  assert.equal((await r.json()).engine, 'LanguageTool self-hosted');
  results.push({test: 'Authenticated engine readiness', status: 'PASS'});
  const checked = await fetch(origin + '/check', {method: 'POST', headers: {...extraHeaders, authorization: 'Bearer ' + token, 'content-type': 'application/json'},
    body: JSON.stringify({text: 'Please accomodate the request. She has went to the meeting.', language: 'en-GB'}), signal: AbortSignal.timeout(25000), redirect: 'error'});
  assert.equal(checked.status, 200);
  assert.equal(checked.headers.get('access-control-allow-origin'), null);
  const data = await checked.json();
  assert.equal(data.software.name, 'LanguageTool'); assert.equal(data.truncated, false);
  for (const word of ['accommodate', 'gone']) {
    assert.ok(data.matches.some(m => m.replacements?.some(r => r.value === word)), 'Missing expected correction: ' + word);
    results.push({test: 'Real LanguageTool suggests ' + word, status: 'PASS'});
  }
  return results;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.env.CLEARWRITE_SMOKE_ORIGIN || !process.env.CLEARWRITE_SERVICE_TOKEN) throw Error('Set smoke origin and service token.');
  console.log(JSON.stringify(await smoke(process.env.CLEARWRITE_SMOKE_ORIGIN, process.env.CLEARWRITE_SERVICE_TOKEN), null, 2));
}
