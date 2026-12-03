import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import http from 'node:http';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {createGateway} from '../service/gateway.mjs';
import {readConfig} from '../service/config.mjs';
const require = createRequire(import.meta.url), {parse} = require('../service-endpoint.js');
const token = 'synthetic-cloud-test-token-1234567890';

for (const input of ['https://grammar.example.test', 'https://grammar.example.test/', 'https://grammar.example.test:9443', 'http://localhost:8765', 'http://127.0.0.1:8765']) {
  test('accept explicit service endpoint: ' + input, () => {
    const p = parse(input); assert.ok(p); assert.equal(p.remote, input.startsWith('https:'));
    assert.equal(p.permission, new URL(input).protocol + '//' + new URL(input).hostname + '/*');
  });
}
for (const input of ['http://grammar.example.test', 'http://192.168.1.10:8765', 'http://127.0.0.1.evil.test',
  'https://user:secret@grammar.example.test', 'https://grammar.example.test/check', 'https://grammar.example.test?token=secret',
  'https://grammar.example.test#token', 'https://grammar.example.test?', 'https://grammar.example.test#',
  'ftp://grammar.example.test', 'javascript:alert(1)', 'https:\\grammar.example.test', 'not a URL', null]) {
  test('reject unsafe/ambiguous service endpoint: ' + input, () => assert.equal(parse(input), null));
}
test('local defaults stay compatible; cloud honors platform PORT and exact hosts', () => {
  const local = readConfig({}); assert.equal(local.bind, '127.0.0.1'); assert.equal(local.port, 8765);
  const cloud = readConfig({CLEARWRITE_MODE: 'cloud', CLEARWRITE_SERVICE_TOKEN: token, CLEARWRITE_ALLOWED_HOSTS: 'Grammar.Example.Test', PORT: '9000'});
  assert.equal(cloud.bind, '0.0.0.0'); assert.equal(cloud.port, 9000); assert.ok(cloud.allowedHosts.includes('grammar.example.test'));
  assert.equal(readConfig({PORT: '9000', CLEARWRITE_PORT: '8765'}).port, 8765);
});
for (const patch of [{CLEARWRITE_SERVICE_TOKEN: undefined}, {CLEARWRITE_ALLOWED_HOSTS: ''}, {CLEARWRITE_ALLOWED_HOSTS: '*.example.test'},
  {CLEARWRITE_ALLOWED_HOSTS: 'https://grammar.example.test'}, {CLEARWRITE_ALLOWED_HOSTS: 'grammar.example.test:443'},
  {CLEARWRITE_ALLOWED_HOSTS: 'bad..test'}, {CLEARWRITE_SERVICE_TOKEN: 'short'}, {CLEARWRITE_SERVICE_TOKEN: token + '\n'},
  {PORT: '0'}, {PORT: '65536'}, {PORT: '1.5'}, {CLEARWRITE_BIND: '1.2.3.4'}, {CLEARWRITE_MODE: 'typo'}]) {
  test('fail closed for invalid cloud config: ' + Object.keys(patch)[0] + '=' + Object.values(patch)[0], () => {
    assert.throws(() => readConfig({CLEARWRITE_MODE: 'cloud', CLEARWRITE_SERVICE_TOKEN: token, CLEARWRITE_ALLOWED_HOSTS: 'grammar.example.test', ...patch}));
  });
}
test('supervisor refuses missing cloud credentials before Java startup or token generation', () => {
  const env = {...process.env, CLEARWRITE_MODE: 'cloud'}; delete env.CLEARWRITE_SERVICE_TOKEN;
  const result = spawnSync(process.execPath, ['service/start.mjs'], {env, encoding: 'utf8'});
  assert.equal(result.status, 1); assert.match(result.stderr, /Cloud mode requires/); assert.ok(!result.stdout.includes('ready'));
});

async function harness(options = {}) {
  const seen = [];
  const server = createGateway({token, allowedHosts: ['grammar.example.test', '127.0.0.1'], fetchImpl: async (url, init) => {
    seen.push({url: String(url), init});
    return String(url).endsWith('/languages') ? Response.json([{code: 'en'}]) : Response.json({matches: []});
  }, ...options});
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  return {server, seen, url: 'http://127.0.0.1:' + server.address().port,
    stop: () => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); })};
}
async function request(h, path, headers = {}, method = 'GET', body) {
  return new Promise((resolve, reject) => {
    const req = http.request(h.url + path, {method, headers}, res => {
      let raw = ''; res.on('data', b => raw += b); res.on('end', () => resolve({status: res.statusCode, headers: res.headers, raw, data: JSON.parse(raw)}));
    }); req.on('error', reject); req.end(body);
  });
}
const auth = {host: 'grammar.example.test', authorization: 'Bearer ' + token};
test('public hostname works through ingress; unknown Host and spoofed proxy headers fail', async () => {
  const h = await harness(); try {
    for (const host of ['grammar.example.test', 'GRAMMAR.EXAMPLE.TEST:443']) assert.equal((await request(h, '/health', {...auth, host})).status, 200);
    for (const host of ['evil.test', 'grammar.example.test.evil.test', 'grammar.example.test:99999'])
      assert.equal((await request(h, '/health', {...auth, host, 'x-forwarded-host': 'grammar.example.test'})).status, 403);
  } finally { await h.stop(); }
});
test('only minimal liveness/readiness probes bypass auth; grammar and metadata stay private', async () => {
  const h = await harness(); try {
    for (const path of ['/livez', '/readyz']) {
      const r = await request(h, path, {host: '10.0.0.5'}); assert.equal(r.status, 200); assert.deepEqual(r.data, {ok: true});
      assert.equal(r.headers['cache-control'], 'no-store'); assert.equal(r.headers['access-control-allow-origin'], undefined);
    }
    for (const path of ['/health', '/check', '/readyz?detail=1', '/v2/check'])
      assert.equal((await request(h, path, {host: 'grammar.example.test'})).status, 401);
    assert.equal((await request(h, '/health', {...auth, authorization: 'Bearer wrong-token'})).status, 401);
    assert.equal((await request(h, '/readyz', auth, 'POST')).status, 404);
  } finally { await h.stop(); }
});
test('readiness reflects engine failure; liveness still succeeds; probes do not consume check quota', async () => {
  const h = await harness({rateLimit: 1, fetchImpl: async () => new Response('unavailable', {status: 503})});
  try {
    for (let n = 0; n < 3; n++) assert.equal((await request(h, '/readyz')).status, 503);
    assert.equal((await request(h, '/livez')).status, 200);
    assert.equal((await request(h, '/health', auth)).status, 503);
    assert.equal((await request(h, '/health', auth)).status, 429);
  } finally { await h.stop(); }
});
test('readiness probes coalesce and recover after cached failure expires', async () => {
  let calls = 0, ready = false;
  const h = await harness({readinessCacheMs: 15, fetchImpl: async () => { calls++; await new Promise(r => setTimeout(r, 5)); return Response.json(ready ? [{code: 'en'}] : []); }});
  try {
    const rs = await Promise.all(Array.from({length: 8}, () => request(h, '/readyz')));
    assert.ok(rs.every(r => r.status === 503)); assert.equal(calls, 1);
    ready = true; await new Promise(r => setTimeout(r, 20)); assert.equal((await request(h, '/readyz')).status, 200); assert.equal(calls, 2);
  } finally { await h.stop(); }
});
test('forwarded client IP cannot bypass per-replica quota', async () => {
  const h = await harness({rateLimit: 1}); try {
    assert.equal((await request(h, '/health', {...auth, 'x-forwarded-for': '1.2.3.4'})).status, 200);
    const r = await request(h, '/health', {...auth, 'x-forwarded-for': '5.6.7.8'});
    assert.equal(r.status, 429); assert.equal(r.headers['retry-after'], '60');
  } finally { await h.stop(); }
});
test('JSON null, excessive bodies and unsupported media fail without upstream work', async () => {
  const h = await harness(); try {
    const headers = {...auth, 'content-type': 'application/json'};
    assert.equal((await request(h, '/check', headers, 'POST', 'null')).status, 400);
    assert.equal((await request(h, '/check', headers, 'POST', 'x'.repeat(100001))).status, 413);
    assert.equal((await request(h, '/check', {...auth, 'content-type': 'application/jsonp'}, 'POST', '{}')).status, 415);
    assert.equal(h.seen.length, 0);
  } finally { await h.stop(); }
});
test('only the configured upstream receives text, regardless of request-supplied URL', async () => {
  const h = await harness(); try {
    const r = await request(h, '/check', {...auth, 'content-type': 'application/json'}, 'POST', JSON.stringify({text: 'A synthetic draft.', language: 'en-GB', upstream: 'https://evil.test'}));
    assert.equal(r.status, 200); assert.equal(h.seen[0].url, 'http://127.0.0.1:8081/v2/check');
  } finally { await h.stop(); }
});
test('concurrent checks are bounded and capacity returns after completion', async () => {
  let release, started, calls = 0; const began = new Promise(r => started = r);
  const h = await harness({maxConcurrent: 1, fetchImpl: async () => { if (++calls === 1) { started(); await new Promise(r => release = r); } return Response.json({matches: []}); }});
  try {
    const body = JSON.stringify({text: 'Synthetic.', language: 'en-GB'}), headers = {...auth, 'content-type': 'application/json'};
    const first = request(h, '/check', headers, 'POST', body); await began;
    assert.equal((await request(h, '/check', headers, 'POST', body)).status, 429);
    release(); assert.equal((await first).status, 200);
    assert.equal((await request(h, '/check', headers, 'POST', body)).status, 200);
  } finally { await h.stop(); }
});
