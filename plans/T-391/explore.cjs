// T-424 E2E vong 1: kham pha lo the lo hang qua BE local (inventory :8103). Chi doc.
const fs = require('fs'); const path = require('path');
module.exports = async ({ page, log, BASE }) => {
  let auth = null; page.on('request', (r) => { const h = r.headers().authorization; if (h && /^Bearer /.test(h)) auth = h; });
  await page.goto(BASE + '/storage/the-lo-hang');
  for (let i = 0; i < 60 && !auth; i++) await page.waitForTimeout(1000);
  await page.waitForTimeout(4000);
  const call = (path_, body, method) => page.evaluate(async ({ auth, path_, body, method }) => { const r = await fetch('/inventory/api' + path_, { method: method || 'POST', headers: { authorization: auth, 'content-type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body) }); let j = null; try { j = await r.json(); } catch {} return { s: r.status, j }; }, { auth, path_, body, method });
  const out = {};
  for (const cat of [77, 79, 33, 120, 118]) {
    const rows = [];
    for (let pg = 1; pg < 30; pg++) {
      const r = await call('/lot-card/search', { filter: { goodsCategoryId: cat }, pagination: { page: pg, size: 100 } });
      const d = r.j && (r.j.data || r.j);
      if (r.s !== 200 || !d || !d.content) { log('cat', cat, 'status', r.s, JSON.stringify(r.j).slice(0, 200)); break; }
      rows.push(...d.content); if (pg >= d.totalPages) break;
    }
    out[cat] = rows; log('cat', cat, 'rows', rows.length);
  }
  fs.writeFileSync(path.join(__dirname, 'explore.json'), JSON.stringify(out));
};
