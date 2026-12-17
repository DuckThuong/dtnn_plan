// T-448 ca C: vào Chỉnh sửa bản 38296, thử mở ô Đơn vị ban hành (KHÔNG Lưu).
module.exports = async ({ page, log, BASE }) => {
  const id = process.env.ID;
  await page.route(/\/(submit|save-and-submit|approve|reject|cancel|start|finish|start-execution|finish-execution)(\?.*)?$/i, (route) => route.abort());
  await page.goto(BASE + `/document-management/${id}/view`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  await page.locator('button', { hasText: /^\s*Chỉnh sửa\s*$/ }).first().evaluate(el => el.click()); await page.waitForTimeout(8000);
  const g = page.locator('.document-management-detail__field, div.cmm-form-group').filter({ has: page.locator('label', { hasText: 'Đơn vị ban hành' }) }).filter({ hasNot: page.locator('label', { hasText: 'Cấp đơn vị' }) }).first();
  log('HTML ô ĐVBH', (await g.innerHTML()).replace(/<!--[^>]*-->/g, '').replace(/\s+/g, ' ').slice(0, 900));
  try { await g.locator('.p-select, p-select, [role=combobox]').first().click({ timeout: 5000 }); await page.waitForTimeout(1500); log('LỰA CHỌN', JSON.stringify(await page.locator('.p-select-option, li[role=option]').allInnerTexts())); }
  catch (e) { log('KHÔNG MỞ ĐƯỢC ô ĐVBH:', e.message.split('\n').slice(0, 3).join(' ')); }
  await page.screenshot({ path: __dirname + '/c-click.png', fullPage: true });
};
