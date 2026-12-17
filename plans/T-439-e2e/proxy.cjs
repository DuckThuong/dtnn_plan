// HTTP proxy cục bộ :4401 cho trình duyệt E2E — localhost:4400/config-engine/api/** → BE local :8114, còn lại giữ đích. Chuyển tiếp NGUYÊN
// byte (Playwright chặn request thì rơi nội dung tệp multipart). Cấm cứng gửi duyệt / duyệt / từ chối / hủy.
const http = require('http'), net = require('net');
const srv = http.createServer((q, s) => {
  const u = new URL(q.url, 'http://localhost:4400');
  if (/\/(submit|save-and-submit|approve|reject|cancel|hand-signed)$/.test(u.pathname)) { console.log('CHẶN', q.method, u.pathname); s.writeHead(403); return s.end(); }
  const ce = u.port === '4400' && u.pathname.startsWith('/config-engine/api/');
  const path = (ce ? u.pathname.slice('/config-engine'.length) : u.pathname) + u.search;
  const up = q.method !== 'GET' && /draft-word/.test(path); let n = 0;
  const headers = { ...q.headers, host: ce ? 'localhost:8114' : u.host }; delete headers['proxy-connection']; if (ce) delete headers.origin;
  const r = http.request({ host: u.hostname, port: ce ? 8114 : u.port || 80, method: q.method, path, headers }, (a) => {
    s.writeHead(a.statusCode, a.headers); const b = []; a.on('data', (c) => { if (up) b.push(c); s.write(c); });
    a.on('end', () => { if (up) console.log('PROXY', q.method, path, a.statusCode, 'nhận', n, 'byte', Buffer.concat(b).toString('utf8').slice(0, 300)); s.end(); });
  });
  r.on('error', (e) => { console.log('PROXY LỖI', u.host + u.pathname, e.code); if (!s.headersSent) s.writeHead(502); s.end(); });
  q.on('data', (c) => { n += c.length; r.write(c); }); q.on('end', () => r.end());
});
srv.on('connect', (q, c, head) => { const [h, p] = q.url.split(':'); const t = net.connect(p, h, () => { c.write('HTTP/1.1 200 OK\r\n\r\n'); t.write(head); t.pipe(c); c.pipe(t); }); t.on('error', () => c.destroy()); c.on('error', () => t.destroy()); });
srv.listen(4401, () => console.log('proxy :4401'));
