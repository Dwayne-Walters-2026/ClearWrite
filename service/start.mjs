import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createGateway} from './gateway.mjs';
import {readConfig} from './config.mjs';

const config = readConfig(); // Fail closed before creating state or starting Java.
const dir = path.dirname(fileURLToPath(import.meta.url));
let token = config.token, tokenPath;
if (!token) {
  const state = process.env.CLEARWRITE_STATE_DIR || path.join(dir, '.state');
  fs.mkdirSync(state, {recursive: true, mode: 0o700});
  tokenPath = path.join(state, 'pairing-token');
  if (fs.existsSync(tokenPath)) token = fs.readFileSync(tokenPath, 'utf8').trim();
  else { token = randomBytes(32).toString('hex'); fs.writeFileSync(tokenPath, token + '\n', {mode: 0o600, flag: 'wx'}); }
}
const gateway = createGateway({...config, token});
if (!fs.existsSync(path.join(dir, 'target/lib/languagetool-server-6.6.jar')))
  throw Error('Build service dependencies first. See service/README.md.');
const engine = spawn('java', ['-Djava.net.preferIPv4Stack=true', '-Xms128m', '-Xmx768m',
  '-Dlogback.configurationFile=logback.xml', '-cp', 'target/lib/*',
  'org.languagetool.server.HTTPServer', '--config', 'server.properties', '--port', '8081'], {cwd: dir, stdio: 'ignore'});
let engineExited = false, stopping = false, forceTimer;
function stop(code = 0) {
  if (stopping) return;
  stopping = true; process.exitCode = code;
  gateway.close(); gateway.closeAllConnections(); engine.kill('SIGTERM');
  forceTimer = setTimeout(() => { engine.kill('SIGKILL'); }, 5000); forceTimer.unref();
}
process.on('SIGINT', () => stop()); process.on('SIGTERM', () => stop());
engine.on('error', () => { engineExited = true; console.error('Java could not start. Check Java 21 and PATH.'); stop(1); });
engine.on('exit', () => {
  engineExited = true; clearTimeout(forceTimer);
  if (!stopping) { console.error('LanguageTool stopped; restart the service.'); stop(1); }
});
let ready = false;
for (let n = 0; n < 100 && !stopping && !engineExited; n++) {
  try {
    const r = await fetch('http://127.0.0.1:8081/v2/languages', {signal: AbortSignal.timeout(500)});
    if (r.ok) { ready = true; break; }
  } catch { /* Engine warming up. No drafts or tokens are logged. */ }
  await new Promise(r => setTimeout(r, 300));
}
if (!ready && !stopping) { console.error('LanguageTool failed to start. Check that port 8081 is free.'); stop(1); }
if (ready && !stopping) {
  gateway.on('error', () => { console.error('Gateway could not start. Check its configured port.'); stop(1); });
  gateway.listen(config.port, config.bind, () => {
    console.log('ClearWrite LanguageTool service ready (' + config.mode + ', port ' + config.port + ').');
    if (tokenPath) console.log('Pairing token file: ' + tokenPath);
    else console.log('Pairing token supplied by the deployment secret.');
  });
}
