'use strict';
// node run.cjs <port> <file.js>  — file.js là thân hàm async (page, BASE, OUT, shot)
const { attach } = require('./cdp.cjs');
const fs = require('fs'), path = require('path');
(async () => {
  const { b, page, BASE, OUT } = await attach(process.argv[2]);
  const shot = (n, full) => page.screenshot({ path: path.join(OUT, n), fullPage: !!full });
  const writes = [];
  page.on('request', (r) => { if (!['GET','HEAD','OPTIONS'].includes(r.method())) writes.push(r.method() + ' ' + r.url().replace(/^https?:\/\/[^/]+/, '').split('?')[0]); });
  try {
    const fn = new (Object.getPrototypeOf(async function(){}).constructor)('page','BASE','OUT','shot', fs.readFileSync(process.argv[3], 'utf8'));
    const r = await fn(page, BASE, OUT, shot);
    if (r !== undefined) console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1));
    console.log('WRITES', JSON.stringify(writes));
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
