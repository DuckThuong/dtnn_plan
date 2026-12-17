// T-424 E2E vong 1 - UI: danh sach co cot Ngan/Lo, in 1 la trong mo ta. Chi doc (khong bam ghi).
const path = require('path');
module.exports = async ({ page, log, BASE }) => {
  const out = (n) => path.join(__dirname, n);
  await page.goto(BASE + '/storage/the-lo-hang');
  await page.locator('app-process-context-bar').waitFor({ timeout: 120000 });
  await page.waitForTimeout(4000);
  for (const id of ['lotCardFromDate', 'lotCardToDate']) { await page.locator('#' + id).fill(''); await page.keyboard.press('Escape'); }
  const xem = async () => { const w = page.waitForResponse((r) => /lot-card\/search/.test(r.url()), { timeout: 60000 }); await page.locator('.lot-card-list__filter-actions button[type=submit]').click(); await w; await page.waitForTimeout(2000); };
  for (const [name, shot] of [['Lương thực và thực phẩm thiết yếu', 'e2e-luong-thuc.png'], ['Muối trắng', 'e2e-muoi.png']]) {
    await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(1500);
    await xem();
    log('CAT', name, '=>', (await page.locator('.lot-card-list__count').innerText()).replace(/\s+/g, ' '));
    await page.screenshot({ path: out(shot), fullPage: true });
  }
  await page.getByRole('button', { name: 'Vật tư thiết bị', exact: true }).click(); await page.waitForTimeout(1500);
  await xem();
  log('CAT VT =>', (await page.locator('.lot-card-list__count').innerText()).replace(/\s+/g, ' '));
  log('HEADERS', JSON.stringify((await page.locator('table thead th').allInnerTexts()).map((h) => h.trim())));
  await page.screenshot({ path: out('e2e-vt-danh-sach.png') });
  const LOT = 'bm26 Lô trống P6';
  let row = page.locator('tbody tr').filter({ hasText: LOT }).first();
  for (let pg = 0; pg < 6 && !(await row.count()); pg++) { const next = page.locator('.p-paginator-next').first(); if (!(await next.count()) || (await next.isDisabled())) break; await next.click(); await page.waitForTimeout(1500); row = page.locator('tbody tr').filter({ hasText: LOT }).first(); }
  log('ROW', (await row.count()) ? (await row.innerText()).replace(/\s+/g, ' ').slice(0, 400) : 'NOT FOUND');
  await row.locator('.p-checkbox-box, input[type=checkbox]').first().click({ force: true });
  const pr = page.waitForResponse((r) => /lot-card\/print/.test(r.url()), { timeout: 60000 });
  await page.locator('.lot-card-list__table-toolbar button').click();
  log('PRINT status', (await pr).status());
  await page.locator('.lot-card-sheet').first().waitFor({ timeout: 30000 });
  await page.waitForTimeout(1500);
  log('SHEETS', await page.locator('.lot-card-sheet').count());
  log('LINES', JSON.stringify((await page.locator('.lot-card-sheet').first().locator('.lot-card-sheet__line').allInnerTexts()).map((l) => l.replace(/\s+/g, ' ').trim())));
  await page.screenshot({ path: out('e2e-in-la-trong.png') });
};
