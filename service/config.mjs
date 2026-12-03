const localHosts = ['localhost', '127.0.0.1', '[::1]'];
export function validHost(value) {
  return typeof value === 'string' && (localHosts.includes(value) ||
    /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/i.test(value) &&
    value.split('.').every(label => label.length >= 1 && label.length <= 63 && !label.startsWith('-') && !label.endsWith('-')));
}
export function validToken(value) {
  return typeof value === 'string' && /^[\x21-\x7e]{24,256}$/.test(value);
}
export function readConfig(env = process.env) {
  const mode = env.CLEARWRITE_MODE || 'local';
  if (!['local', 'cloud'].includes(mode)) throw Error('CLEARWRITE_MODE must be local or cloud.');
  const bind = env.CLEARWRITE_BIND || (mode === 'cloud' ? '0.0.0.0' : '127.0.0.1');
  if (!['127.0.0.1', '0.0.0.0'].includes(bind)) throw Error('Invalid bind address.');
  const port = Number(env.CLEARWRITE_PORT || env.PORT || 8765);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid gateway port.');
  const allowedHosts = (env.CLEARWRITE_ALLOWED_HOSTS || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  if (allowedHosts.some(x => !validHost(x))) throw Error('Allowed hosts must be exact hostnames without schemes, ports or wildcards.');
  const token = env.CLEARWRITE_SERVICE_TOKEN;
  if (token !== undefined && !validToken(token)) throw Error('Invalid service token: use 24–256 visible ASCII characters.');
  if (mode === 'cloud' && (!token || !allowedHosts.length))
    throw Error('Cloud mode requires CLEARWRITE_SERVICE_TOKEN and CLEARWRITE_ALLOWED_HOSTS.');
  return {mode, bind, port, token, allowedHosts: [...new Set([...localHosts, ...allowedHosts])]};
}
