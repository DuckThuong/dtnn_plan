// T-423 E2E vong 2b: dong lo CLKK cu (lo 1483, B-21637, Muoi) tren danh sach. Chi doc.
const path = require('path');
module.exports = async ({ page, log, BASE }) => {
  const out = (n) => path.join(__dirname, n);
  // Danh sach phan trang 10 dong: noi size len 200 de 1 trang du 104 lo (chi doi tham so phan trang, khong doi bo loc)
  await page.route('**/lot-card/search', (route) => { let b = {}; try { b = JSON.parse(route.request().postData() || '{}'); } catch {} if (b.pagination) b.pagination.size = Number(process.env.PG_SIZE || 100); return route.fallback({ postData: JSON.stringify(b) }); });
  await page.goto(BASE + '/storage/the-lo-hang');
  await page.locator('app-process-context-bar').waitFor({ timeout: 120000 });
  await page.waitForTimeout(4000);
  for (const id of ['lotCardFromDate', 'lotCardToDate']) { await page.locator('#' + id).fill(''); await page.keyboard.press('Escape'); }
  await page.getByRole('button', { name: 'Muối trắng', exact: true }).click(); await page.waitForTimeout(1500);
  const w = page.waitForResponse((r) => /lot-card\/search/.test(r.url()), { timeout: 60000 });
  await page.locator('.lot-card-list__filter-actions button[type=submit]').click(); const resp = await w; await page.waitForTimeout(2000);
  try { const j = await resp.json(); const d = j.data || j; log('SEARCH resp', resp.status(), 'total', d.totalElements, 'content', (d.content || []).length, j.message || ''); } catch (e) { log('SEARCH resp parse', e.message); }
  log('UI Muối =>', (await page.locator('.lot-card-list__count').innerText()).replace(/\s+/g, ' '));
  for (const dn of ['100/QĐ-HNN', 'E2E1117N-DK-muoi-dcnb-DCNBCC/QĐ-CCHN', '814/QĐ-CC-HN']) {
    let row = page.locator('tbody tr').filter({ hasText: dn }).first();
    for (let pg = 0; pg < 15 && !(await row.count()); pg++) {
      const next = page.locator('.p-paginator-next').first();
      if (!(await next.count()) || (await next.isDisabled())) break;
      await next.click(); await page.waitForTimeout(1500); row = page.locator('tbody tr').filter({ hasText: dn }).first();
    }
    if (!(await row.count())) { log('UI ROW', dn, 'NOT FOUND'); continue; }
    await row.scrollIntoViewIfNeeded();
    const cells = (await row.locator('td').allInnerTexts()).map((c) => c.replace(/\s+/g, ' ').trim());
    log('UI ROW', dn, JSON.stringify(cells.map((c) => (c.length > 160 ? c.slice(0, 160) + '…(' + c.length + ' ký tự)' : c))));
    await row.screenshot({ path: out('e2e-v2-row-' + dn.replace(/[^A-Za-z0-9]+/g, '_') + '.png') });
    const first = page.locator('.p-paginator-first').first(); if (await first.count() && !(await first.isDisabled())) { await first.click(); await page.waitForTimeout(1500); }
  }
};
