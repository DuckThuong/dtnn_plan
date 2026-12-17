// T-448 thăm dò ô Tên điểm kho trong lưới (KHÔNG Lưu)
const pickIn = async (page, scope, text) => {
  await scope.locator('.p-select-label, [role=combobox]').first().click({ timeout: 10000 }); await page.waitForTimeout(1500);
  const o = page.locator('.p-select-option, li[role=option]').filter({ hasText: text }).first();
  await o.click(); await page.waitForTimeout(2500);
};
const field = (page, label) => page.locator('.document-management-detail__field, div.cmm-form-group').filter({ has: page.locator('label', { hasText: label }) }).first();
module.exports = async ({ page, log, BASE }) => {
  page.on('response', async r => { if (/field-options\/batch|render\?/.test(r.url())) { let b = ''; try { b = (await r.text()); } catch {} const m = b.match(/.{0,200}(90055|90056|Vũ Thư|WAREHOUSE).{0,300}/); log('RESP', r.url().replace(BASE, '').slice(-60), r.status(), b.length, m ? m[0].replace(/\s+/g, ' ') : ''); } });
  await page.goto(BASE + '/document-management/create', { waitUntil: 'domcontentloaded' });
  await page.getByText('Loại hàng', { exact: false }).first().waitFor({ timeout: 180000 }); await page.waitForTimeout(6000);
  await pickIn(page, field(page, 'Loại hàng'), 'Lương thực');
  await pickIn(page, field(page, 'Hình thức'), 'Điều chuyển nội bộ');
  await pickIn(page, field(page, 'Phân loại'), 'Quyết định');
  await pickIn(page, field(page, 'Loại văn bản'), 'QĐ điều chuyển nội bộ Chi cục');
  await page.getByRole('button', { name: /Thêm dòng/ }).click(); await page.waitForTimeout(3000);
  const row = page.locator('table').filter({ hasText: 'Tên điểm kho' }).locator('tbody tr').first();
  log('TD2 HTML', (await row.locator('td').nth(1).innerHTML()).replace(/\s+/g, ' ').slice(0, 700));
  await row.locator('td').nth(1).click().catch(() => {}); await page.waitForTimeout(1500);
  log('OPTIONS sau click ô kho', JSON.stringify((await page.locator('.p-select-option, li[role=option]').allInnerTexts()).slice(0, 30)));
};
