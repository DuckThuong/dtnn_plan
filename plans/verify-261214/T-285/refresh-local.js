'use strict';
const { bearer } = require('../../../tools/dev-sql-runner/dev-api.js');
(async () => {
  const t = await bearer();
  for (const p of ['/api/doc-type/refresh-cache']) {
    const r = await fetch('http://localhost:8114' + p, { method: 'PUT', headers: { Authorization: 'Bearer ' + t } });
    console.log(p, 'HTTP', r.status, (await r.text()).slice(0, 200));
  }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
