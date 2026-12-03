import http from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {readConfig, validHost, validToken} from './config.mjs';

export function createGateway({token, upstream = 'http://127.0.0.1:8081/v2/check', fetchImpl = fetch,
  timeoutMs = 20000, maxConcurrent = 2, rateLimit = 90,
  allowedHosts = ['localhost', '127.0.0.1', '[::1]'], readinessCacheMs = 1000} = {}) {
  if (!validToken(token)) throw Error('Set a service pairing token of 24–256 visible ASCII characters.');
  if (!Array.isArray(allowedHosts) || !allowedHosts.length || allowedHosts.some(x => !validHost(x)))
    throw Error('Invalid allowed hosts.');
  const hosts = new Set(allowedHosts.map(x => x.toLowerCase()));
  const target = new URL(upstream);
  if (target.username || target.password || target.search || target.hash || !['http:', 'https:'].includes(target.protocol))
    throw Error('Invalid upstream configuration.');
  const known = Buffer.from(token);
  // One private-pilot credential has one quota per replica. Proxy headers cannot bypass it.
  let active = 0, rate = {start: 0, n: 0}, readiness, readinessUntil = 0;
  function reply(res, status, value) {
    if (res.destroyed || res.writableEnded) return;
    res.writeHead(status, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store',
      'x-content-type-options': 'nosniff', ...(status === 429 ? {'retry-after': '60'} : {})});
    res.end(JSON.stringify(value));
  }
  async function engineReady() {
    try {
      const r = await fetchImpl(new URL('languages', target), {signal: AbortSignal.timeout(Math.min(timeoutMs, 2000)), redirect: 'error'});
      if (!r.ok) return false;
      const langs = await r.json();
      return Array.isArray(langs) && langs.some(l => l.code === 'en');
    } catch { return false; }
  }
  function probeReady() {
    if (!readiness || Date.now() >= readinessUntil) {
      readiness = engineReady();
      readinessUntil = Infinity;
      readiness.finally(() => { readinessUntil = Date.now() + readinessCacheMs; });
    }
    return readiness;
  }
  const server = http.createServer(async (req, res) => {
    // Infrastructure probes reveal only a boolean; grammar/metadata routes require auth.
    if (req.method === 'GET' && req.url === '/livez') return reply(res, 200, {ok: true});
    if (req.method === 'GET' && req.url === '/readyz') {
      const ok = await probeReady(); return reply(res, ok ? 200 : 503, {ok});
    }
    const host = /^(\[[a-f0-9:]+\]|[a-z0-9.-]+)(?::([0-9]{1,5}))?$/i.exec(req.headers.host || '');
    if (!host || !hosts.has(host[1].toLowerCase()) || host[2] && (+host[2] < 1 || +host[2] > 65535))
      return reply(res, 403, {error: 'Host not allowed.'});
    const supplied = Buffer.from(req.headers.authorization?.replace(/^Bearer /, '') || '');
    if (supplied.length !== known.length || !timingSafeEqual(supplied, known))
      return reply(res, 401, {error: 'Pairing token required.'});
    // No CORS grant. The extension worker makes requests.
    const now = Date.now();
    if (now - rate.start >= 60000) rate = {start: now, n: 0};
    if (++rate.n > rateLimit) return reply(res, 429, {error: 'Rate limit reached; retry later.'});
    if (req.url === '/health' && req.method === 'GET') {
      if (!await engineReady()) return reply(res, 503, {error: 'LanguageTool is not ready.'});
      return reply(res, 200, {ok: true, engine: 'LanguageTool self-hosted', languages: ['en-GB', 'en-US'], maxCharacters: 20000});
    }
    if (req.url !== '/check' || req.method !== 'POST') return reply(res, 404, {error: 'Unknown route.'});
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || ''))
      return reply(res, 415, {error: 'Send application/json.'});
    if (active >= maxConcurrent) return reply(res, 429, {error: 'Service busy; retry shortly.'});
    if (+req.headers['content-length'] > 100000) return reply(res, 413, {error: 'Request too large.'});
    const chunks = []; let size = 0;
    try {
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 100000) { reply(res, 413, {error: 'Request too large.'}); req.resume(); return; }
        chunks.push(chunk);
      }
    } catch { return; }
    let body;
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
    catch { return reply(res, 400, {error: 'Invalid JSON.'}); }
    if (!body || typeof body.text !== 'string' || !body.text.trim() || body.text.length > 20000 || !['en-GB', 'en-US'].includes(body.language))
      return reply(res, 400, {error: 'Use 1–20,000 characters and en-GB/en-US.'});
    if (active >= maxConcurrent) return reply(res, 429, {error: 'Service busy; retry shortly.'});
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), timeoutMs);
    res.on('close', () => { if (!res.writableEnded) controller.abort(); });
    active++; const start = Date.now();
    try {
      const form = new URLSearchParams({text: body.text, language: body.language, level: body.level === 'picky' ? 'picky' : 'default'});
      const response = await fetchImpl(target, {method: 'POST', body: form, headers: {'content-type': 'application/x-www-form-urlencoded'}, signal: controller.signal, redirect: 'error'});
      if (!response.ok) return reply(res, 502, {error: 'LanguageTool rejected the request.'});
      if (Number(response.headers.get('content-length') || 0) > 2000000) throw Error();
      const raw = await response.text(); if (raw.length > 2000000) throw Error();
      const result = JSON.parse(raw);
      if (!Array.isArray(result.matches) || result.warnings?.incompleteResults)
        return reply(res, 502, {error: 'LanguageTool returned incomplete results.'});
      return reply(res, 200, {software: result.software, language: result.language, matches: result.matches.slice(0, 200), truncated: result.matches.length > 200, elapsedMs: Date.now() - start});
    } catch {
      return reply(res, controller.signal.aborted ? 504 : 502, {error: controller.signal.aborted ? 'Grammar request timed out.' : 'Grammar service unavailable.'});
    } finally { active--; clearTimeout(timer); }
  });
  server.requestTimeout = 10000;
  server.headersTimeout = 5000;
  server.maxHeadersCount = 32;
  return server;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = readConfig();
  const server = createGateway({...config, upstream: process.env.LANGUAGETOOL_URL});
  server.listen(config.port, config.bind, () => console.log('ClearWrite gateway ready.'));
}
