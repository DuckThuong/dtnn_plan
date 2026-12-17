const pick = async (page, label, text, log) => {
  const g = page.locator('.document-management-detail__field, div.cmm-form-group').filter({ has: page.locator('label', { hasText: label }) }).first();
  await g.locator('.p-select-label, [role=combobox]').first().click({ timeout: 10000 }); await page.waitForTimeout(1500);
  if (text) { await page.locator('.p-select-option, li[role=option]').filter({ hasText: text }).first().click(); await page.waitForTimeout(3500); } else await page.keyboard.press('Escape');
};
module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-management/create', { waitUntil: 'domcontentloaded' });
  await page.getByText('Loại hàng', { exact: false }).first().waitFor({ timeout: 180000 }); await page.waitForTimeout(6000);
  await pick(page, 'Loại hàng', 'Vật tư', log);
  await pick(page, 'Hình thức', 'Điều chuyển nội bộ', log);
  await pick(page, 'Phân loại', 'Quyết định', log);
  await pick(page, 'Loại văn bản', 'QĐ điều chuyển nội bộ Chi cục', log);
  await page.getByRole('button', { name: /Thêm dòng/ }).click(); await page.waitForTimeout(2500);
  const rows = page.locator('table tbody tr, [role=row]');
  log('rows', await rows.count());
  log('ROW HTML', (await page.evaluate(() => { const t=[...document.querySelectorAll('table')].find(x=>/Tên điểm kho/.test(x.innerText)); const tr=t&&t.querySelector('tbody tr'); return tr? tr.outerHTML.replace(/<!--[^>]*-->/g,'').replace(/ _ng[a-z0-9-]*="[^"]*"/g,'').slice(0,3500):'no table'; })));
  await page.screenshot({ path: __dirname + '/probe-them4.png', fullPage: true });
};
