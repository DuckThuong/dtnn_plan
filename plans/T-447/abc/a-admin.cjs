// T-448 thăm dò form với tài khoản admin (KHÔNG Lưu)
const pickIn = async (page, scope, text, log, tag) => {
  await scope.locator('.p-select-label, [role=combobox]').first().click({ timeout: 10000 }); await page.waitForTimeout(1500);
  const opts = (await page.locator('.p-select-option, li[role=option]').allInnerTexts()).map(s => s.trim());
  if (tag) log('OPT', tag, JSON.stringify(opts.slice(0, 40)));
  const o = text ? page.locator('.p-select-option, li[role=option]').filter({ hasText: text }).first() : page.locator('.p-select-option, li[role=option]').first();
  await o.click(); await page.waitForTimeout(2500);
};
const field = (page, label) => page.locator('.document-management-detail__field, div.cmm-form-group').filter({ has: page.locator('label', { hasText: label }) }).first();
const dump = (page) => page.evaluate(() => [...document.querySelectorAll('.document-management-detail__field, div.cmm-form-group')].map(g => [(g.querySelector('label') || {}).innerText, ((g.querySelector('.p-select-label') || {}).innerText || '').trim(), !!g.querySelector('.p-disabled, .p-select-disabled, [disabled]')]));
module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-management/create', { waitUntil: 'domcontentloaded' });
  await page.getByText('Loại hàng', { exact: false }).first().waitFor({ timeout: 180000 }); await page.waitForTimeout(6000);
  await pickIn(page, field(page, 'Loại hàng'), 'Lương thực', log);
  await pickIn(page, field(page, 'Hình thức'), 'Điều chuyển nội bộ', log);
  await pickIn(page, field(page, 'Phân loại'), 'Quyết định', log);
  log('SAU PHÂN LOẠI', JSON.stringify(await dump(page)));
  await pickIn(page, field(page, 'Cấp đơn vị ban hành'), null, log, 'Cấp ĐVBH').catch(e => log('ERR cấp', e.message.slice(0, 100)));
  log('SAU CẤP', JSON.stringify(await dump(page)));
  await pickIn(page, field(page, 'Loại văn bản'), 'QĐ điều chuyển nội bộ Chi cục', log, 'Loại văn bản').catch(e => log('ERR loại', e.message.slice(0, 100)));
  await pickIn(page, field(page, 'Đơn vị ban hành'), null, log, 'ĐVBH').catch(e => log('ERR đvbh', e.message.slice(0, 100)));
  log('CUỐI', JSON.stringify(await dump(page)));
  await page.screenshot({ path: __dirname + '/a-admin.png', fullPage: true });
};
