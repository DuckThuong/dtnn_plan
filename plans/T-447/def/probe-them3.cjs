const pick = async (page, label, text, log) => {
  const g = page.locator('.document-management-detail__field, div.cmm-form-group').filter({ has: page.locator('label', { hasText: label }) }).first();
  await g.locator('.p-select-label, [role=combobox]').first().click({ timeout: 10000 }); await page.waitForTimeout(1500);
  const opts = (await page.locator('.p-select-option, li[role=option]').allInnerTexts()).map(s => s.trim());
  log('OPT', label, JSON.stringify(opts.slice(0, 30)));
  if (text) { await page.locator('.p-select-option, li[role=option]').filter({ hasText: text }).first().click(); await page.waitForTimeout(3500); } else await page.keyboard.press('Escape');
};
module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-management/create', { waitUntil: 'domcontentloaded' });
  await page.getByText('Loại hàng', { exact: false }).first().waitFor({ timeout: 180000 }); await page.waitForTimeout(6000);
  await pick(page, 'Loại hàng', 'Vật tư', log);
  await pick(page, 'Hình thức', 'Điều chuyển nội bộ', log);
  await pick(page, 'Phân loại', 'Quyết định', log);
  await pick(page, 'Loại văn bản', 'QĐ điều chuyển nội bộ Chi cục', log);
  log('LABELS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('label, th')].map(l => l.innerText.trim()).filter(Boolean))));
  log('BUTTONS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean))));
  await page.screenshot({ path: __dirname + '/probe-them3.png', fullPage: true });
};
