(function (root) {
  'use strict';
  function parse(value) {
    if (typeof value !== 'string' || !/^https?:\/\//.test(value.trim()) || /[\\?#]/.test(value)) return null;
    try {
      const u = new URL(value.trim());
      if (u.username || u.password || u.search || u.hash || u.pathname !== '/') return null;
      const local = u.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(u.hostname);
      if (!local && u.protocol !== 'https:') return null;
      return {origin: u.origin, remote: !local, permission: u.protocol + '//' + u.hostname + '/*'};
    } catch { return null; }
  }
  root.ClearWriteEndpoint = {parse};
  if (typeof module !== 'undefined') module.exports = root.ClearWriteEndpoint;
})(globalThis);
