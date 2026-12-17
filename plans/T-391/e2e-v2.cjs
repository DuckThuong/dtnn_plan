// T-423 E2E vong 2 (anh xa tam LT->01, MUOI->04 o BE local, KHONG commit): D29 so QD xu ly, D30 thu kho theo Phan quyen kho,
// A71/D31 cot Ngan/Lo tren the Luong thuc/Muoi. Chi doc.
const fs = require('fs'); const path = require('path');
const LOTS = [1483, 92148];
module.exports = async ({ page, log, BASE }) => {
  const out = (n) => path.join(__dirname, n);
  let auth = null; page.on('request', (r) => { const h = r.headers().authorization; if (h && /^Bearer /.test(h)) auth = h; });
  await page.goto(BASE + '/storage/the-lo-hang');
  await page.locator('app-process-context-bar').waitFor({ timeout: 120000 });
  for (let i = 0; i < 60 && !auth; i++) await page.waitForTimeout(1000);
  await page.waitForTimeout(3000);
  const call = (p, body) => page.evaluate(async ({ auth, p, body }) => { const r = await fetch('/inventory/api' + p, { method: 'POST', headers: { authorization: auth, 'content-type': 'application/json' }, body: JSON.stringify(body) }); let j = null; try { j = await r.json(); } catch {} return { s: r.status, j }; }, { auth, p, body });
  const found = {};
  for (const cat of [77, 79]) {
    const rows = [];
    for (let pg = 1; pg < 30; pg++) {
      const r = await call('/lot-card/search', { filter: { goodsCategoryId: cat }, pagination: { page: pg, size: 100 } });
      const d = r.j && (r.j.data || r.j);
      if (r.s !== 200 || !d || !d.content) { log('cat', cat, 'status', r.s, JSON.stringify(r.j).slice(0, 200)); break; }
      rows.push(...d.content); if (pg >= d.totalPages) break;
    }
    log('API cat', cat, 'rows', rows.length);
    for (const x of rows) if (LOTS.includes(x.warehouseId)) { found[x.key] = { cat, ...x }; }
  }
  for (const [k, x] of Object.entries(found)) {
    const names = (x.keeperName || '').split(', ').filter(Boolean);
    log('LOT', k, 'cat', x.cat, '| goods', x.goodsName, '| Ngan', x.compartmentName, '| Lo', x.lotName, '| branchKey', x.branchKey, '| decisionNo', x.decisionNo, '| sourceDocNo', x.sourceDocNo, '| keeper count', names.length, '| has qa9/test.thukho.phucly', names.includes('QA9 Thủ kho Phúc Lý'), names.includes('Test Thủ kho Phúc Lý'));
  }
  fs.writeFileSync(out('e2e-v2-found.json'), JSON.stringify(found, null, 1));
  // UI: danh sach the Luong thuc / Muoi, bo loc ngay, tim dong cua lo
  for (const id of ['lotCardFromDate', 'lotCardToDate']) { await page.locator('#' + id).fill(''); await page.keyboard.press('Escape'); }
  const xem = async () => { const w = page.waitForResponse((r) => /lot-card\/search/.test(r.url()), { timeout: 60000 }); await page.locator('.lot-card-list__filter-actions button[type=submit]').click(); await w; await page.waitForTimeout(2000); };
  for (const [name, shot] of [['Lương thực và thực phẩm thiết yếu', 'e2e-v2-luong-thuc.png'], ['Muối trắng', 'e2e-v2-muoi.png']]) {
    await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(1500);
    await xem();
    log('UI', name, '=>', (await page.locator('.lot-card-list__count').innerText()).replace(/\s+/g, ' '));
    log('HEADERS', JSON.stringify((await page.locator('table thead th').allInnerTexts()).map((h) => h.trim())));
    for (const x of Object.values(found)) {
      if ((x.cat === 77) !== (name.startsWith('Lương'))) continue;
      let row = page.locator('tbody tr').filter({ hasText: x.lotName }).filter({ hasText: x.decisionNo || '' }).first();
      for (let pg = 0; pg < 20 && !(await row.count()); pg++) { const next = page.locator('.p-paginator-next').first(); if (!(await next.count()) || (await next.isDisabled())) break; await next.click(); await page.waitForTimeout(1200); row = page.locator('tbody tr').filter({ hasText: x.lotName }).filter({ hasText: x.decisionNo || '' }).first(); }
      if (!(await row.count())) { log('UI ROW', x.key, 'NOT FOUND'); continue; }
      await row.scrollIntoViewIfNeeded();
      const cells = (await row.locator('td').allInnerTexts()).map((c) => c.replace(/\s+/g, ' ').trim());
      log('UI ROW', x.key, JSON.stringify(cells.map((c) => (c.length > 160 ? c.slice(0, 160) + '…(' + c.length + ' ký tự)' : c))));
      await row.screenshot({ path: out('e2e-v2-row-' + x.warehouseId + '.png') });
      // In the lo: kiem so QD + thu kho tren to in
      await row.locator('.p-checkbox-box, input[type=checkbox]').first().click({ force: true });
      const pr = page.waitForResponse((r) => /lot-card\/print/.test(r.url()), { timeout: 60000 });
      await page.locator('.lot-card-list__table-toolbar button').click();
      log('PRINT status', (await pr).status());
      await page.locator('.lot-card-sheet').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(1500);
      const sheet = (await page.locator('.lot-card-sheet').first().innerText()).replace(/\s+/g, ' ');
      log('SHEET', x.key, 'hasDecision', !!x.decisionNo && sheet.includes(x.decisionNo), 'hasQA9', sheet.includes('QA9 Thủ kho Phúc Lý'), sheet.slice(0, 600));
      await page.screenshot({ path: out('e2e-v2-in-' + x.warehouseId + '.png') });
      await page.keyboard.press('Escape'); await page.waitForTimeout(800);
      const close = page.locator('.p-dialog-header-close, button:has-text("Đóng")').first(); if (await close.count()) { await close.click({ force: true }).catch(() => {}); await page.waitForTimeout(800); }
      await row.locator('.p-checkbox-box, input[type=checkbox]').first().click({ force: true }).catch(() => {});
    }
    await page.screenshot({ path: out(shot) });
  }
};
