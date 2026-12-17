// T-424 E2E vong 2 - UI: dong lo CLKK (so QD xu ly) + cot Thu kho + in la trong mo ta. Chi doc.
const path = require('path');
module.exports = async ({ page, log, BASE }) => {
  const out = (n) => path.join(__dirname, n);
  await page.goto(BASE + '/storage/the-lo-hang');
  await page.locator('app-process-context-bar').waitFor({ timeout: 120000 });
  await page.waitForTimeout(4000);
  for (const id of ['lotCardFromDate', 'lotCardToDate']) { await page.locator('#' + id).fill(''); await page.keyboard.press('Escape'); }
  const xem = async () => { const w = page.waitForResponse((r) => /lot-card\/search/.test(r.url()), { timeout: 60000 }); await page.locator('.lot-card-list__filter-actions button[type=submit]').click(); await w; await page.waitForTimeout(2000); };
  const findRow = async (txt) => {
    let row = page.locator('tbody tr').filter({ hasText: txt }).first();
    log('  findRow', txt, 'rows/page', await page.locator('tbody tr').count(), 'paginators', await page.locator('.p-paginator-next').count());
    for (let pg = 0; pg < 30 && !(await row.count()); pg++) { const next = page.locator('.p-paginator-next').first(); if (!(await next.count()) || (await next.isDisabled())) break; await next.click(); await page.waitForTimeout(1200); row = page.locator('tbody tr').filter({ hasText: txt }).first(); }
    return row;
  };
  const cases = [
    { cat: 'Muối trắng', lot: 'E2E1117NDK Lô muoi-dcnb', shot: 'e2e-d29-muoi-clkk-cu-100.png', expect: '100/QĐ-HNN' },
    { cat: 'Lương thực và thực phẩm thiết yếu', lot: 'QA1201-NHAP-QL1-KH-R2 Lô 1', shot: 'e2e-d29-luong-thuc-clkk-moi-312.png', expect: '312/QĐ-DTNN' },
  ];
  for (const c of cases) {
    await page.getByRole('button', { name: c.cat, exact: true }).click(); await page.waitForTimeout(1500);
    await xem();
    const row = await findRow(c.lot);
    if (!(await row.count())) { log('ROW NOT FOUND', c.lot); continue; }
    const txt = (await row.innerText()).replace(/\s+/g, ' ');
    log('ROW', c.lot, '=> hasExpectedQD', txt.includes(c.expect), '| keepers(cells)', (await row.locator('td').nth(14).innerText()).split(',').length);
    await row.scrollIntoViewIfNeeded();
    await row.evaluate((el) => { el.style.outline = '3px solid #e11'; });
    await page.screenshot({ path: out(c.shot) });
  }
  // In 1 la trong mo ta (Luong thuc)
  await page.getByRole('button', { name: 'Lương thực và thực phẩm thiết yếu', exact: true }).click(); await page.waitForTimeout(1500);
  await xem();
  const LOT = 'QA1201-NHAP-LT1B Lô 3';
  const row = await findRow(LOT);
  log('PRINT ROW', (await row.count()) ? 'found' : 'NOT FOUND');
  await row.locator('.p-checkbox-box, input[type=checkbox]').first().click({ force: true });
  const pr = page.waitForResponse((r) => /lot-card\/print/.test(r.url()), { timeout: 60000 });
  await page.locator('.lot-card-list__table-toolbar button').click();
  log('PRINT status', (await pr).status());
  await page.locator('.lot-card-sheet').first().waitFor({ timeout: 30000 });
  await page.waitForTimeout(1500);
  log('SHEETS', await page.locator('.lot-card-sheet').count());
  log('LINES', JSON.stringify((await page.locator('.lot-card-sheet').first().locator('.lot-card-sheet__line').allInnerTexts()).map((l) => l.replace(/\s+/g, ' ').trim())));
  await page.screenshot({ path: out('e2e-d31-in-la-trong-luong-thuc.png') });
};
