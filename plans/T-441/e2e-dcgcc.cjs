// T-441 D60: the lo nhanh NHAP_LTM_DCGCC lay Thu kho theo Phan quyen kho (BE local + anh xa tam LT->01, MUOI->04, khong commit). Chi doc.
const fs = require('fs'); const path = require('path');
const KEYS = ['B-905', 'B-1093', 'B-1094'];
module.exports = async ({ page, log, BASE }) => {
  const out = (n) => path.join(__dirname, n);
  let uiPage = 0; let auth = null; page.on('request', (r) => { const h = r.headers().authorization; if (h && /^Bearer /.test(h)) auth = h; });
  // Lo DCGCC nam o trang sau (BB 10/2026): nang size va ep so trang cho request cua UI, giu nguyen bo loc
  await page.route('**/inventory/api/lot-card/search', async (route) => { const b = JSON.parse(route.request().postData() || '{}'); b.pagination = { ...(b.pagination || {}), page: uiPage || b.pagination?.page || 1, size: 100 }; return route.fallback({ postData: JSON.stringify(b) }); });
  await page.goto(BASE + '/storage/the-lo-hang');
  await page.locator('app-process-context-bar').waitFor({ timeout: 120000 });
  for (let i = 0; i < 60 && !auth; i++) await page.waitForTimeout(1000);
  await page.waitForTimeout(3000);
  const call = (p, body) => page.evaluate(async ({ auth, p, body }) => { const r = await fetch('/inventory/api' + p, { method: 'POST', headers: { authorization: auth, 'content-type': 'application/json' }, body: JSON.stringify(body) }); let j = null; try { j = await r.json(); } catch {} return { s: r.status, j }; }, { auth, p, body });
  const found = [];
  for (const cat of [77, 79]) {
    let n = 0;
    for (let pg = 1; pg < 30; pg++) {
      const r = await call('/lot-card/search', { filter: { goodsCategoryId: cat }, pagination: { page: pg, size: 100 } });
      const d = r.j && (r.j.data || r.j);
      if (r.s !== 200 || !d || !d.content) { log('cat', cat, 'status', r.s, JSON.stringify(r.j).slice(0, 300)); break; }
      n += d.content.length; found.push(...d.content.filter((x) => KEYS.includes(x.key)).map((x) => ({ cat, ...x })));
      if (pg >= d.totalPages) break;
    }
    log('API cat', cat, 'rows', n);
  }
  for (const x of found) log(x.key, 'cat', x.cat, 'lot', x.warehouseId, x.decisionNo, x.sourceDocNo, '| so ten:', (x.keeperName || '').split(', ').filter(Boolean).length, '|', (x.keeperName || 'null').slice(0, 120));
  fs.writeFileSync(out('e2e-dcgcc-found.json'), JSON.stringify(found, null, 1), 'utf8');
  for (const id of ['lotCardFromDate', 'lotCardToDate']) { await page.locator('#' + id).fill(''); await page.keyboard.press('Escape'); }
  for (const [cat, name] of [[77, 'Lương thực và thực phẩm thiết yếu'], [79, 'Muối trắng']]) {
    const want = found.filter((x) => x.cat === cat); if (!want.length) continue;
    await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(1500);
    for (uiPage = 1; uiPage <= 2; uiPage++) {
      const w = page.waitForResponse((r) => /lot-card\/search/.test(r.url()), { timeout: 90000 });
      await page.locator('.lot-card-list__filter-actions button[type=submit]').click(); await w; await page.waitForTimeout(2500);
      log('UI trang', uiPage, 'so dong', await page.locator('table tbody tr').count());
      for (const x of want) {
        const row = page.locator('table tbody tr', { hasText: x.lotName }).filter({ hasText: x.compartmentName }).filter({ hasText: 'AB27V1T2' }).first();
        if (await row.count()) { await row.scrollIntoViewIfNeeded(); log('UI', x.key, (await row.innerText()).replace(/\s+/g, ' ').slice(0, 330)); await row.screenshot({ path: out(`e2e-dcgcc-${x.key}.png`) }); }
      }
    }
    uiPage = 0;
  }
};
