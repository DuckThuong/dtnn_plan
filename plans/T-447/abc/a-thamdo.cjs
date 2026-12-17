// T-448 thăm dò form Căn cứ quản lý hàng → Thêm mới (Lương thực), KHÔNG Lưu. GOODS=Lương thực|Muối
const pickIn = async (page, scope, text, log, tag) => {
  await scope.locator('.p-select-label, [role=combobox]').first().click({ timeout: 10000 }); await page.waitForTimeout(1500);
  const opts = (await page.locator('.p-select-option, li[role=option]').allInnerTexts()).map(s => s.trim());
  if (tag) log('OPT', tag, JSON.stringify(opts.slice(0, 40)));
  const o = text ? page.locator('.p-select-option, li[role=option]').filter({ hasText: text }).first() : page.locator('.p-select-option, li[role=option]').first();
  await o.click(); await page.waitForTimeout(2500);
};
const field = (page, label) => page.locator('.document-management-detail__field, div.cmm-form-group').filter({ has: page.locator('label', { hasText: label }) }).first();
module.exports = async ({ page, log, BASE }) => {
  const goods = process.env.GOODS || 'Lương thực';
  await page.route(/\/(submit|save-and-submit|approve|reject|cancel|start|finish|start-execution|finish-execution)(\?.*)?$/i, (route) => { log('CHẶN THÊM', route.request().url().replace(BASE, '')); return route.abort(); });
  await page.goto(BASE + '/document-management/create', { waitUntil: 'domcontentloaded' });
  await page.getByText('Loại hàng', { exact: false }).first().waitFor({ timeout: 180000 }); await page.waitForTimeout(6000);
  await pickIn(page, field(page, 'Loại hàng'), goods, log, 'Loại hàng');
  await pickIn(page, field(page, 'Hình thức'), 'Điều chuyển nội bộ', log, 'Hình thức');
  await pickIn(page, field(page, 'Phân loại'), 'Quyết định', log, 'Phân loại');
  await pickIn(page, field(page, 'Loại văn bản'), 'QĐ điều chuyển nội bộ Chi cục', log, 'Loại văn bản');
  log('NHÃN', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('label')].map(l => l.innerText.trim()).filter(Boolean))));
  log('ĐVBH', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.document-management-detail__field, div.cmm-form-group')].map(g => [(g.querySelector('label') || {}).innerText, ((g.querySelector('.p-select-label') || {}).innerText || '').trim(), !!g.querySelector('.p-disabled, .p-select-disabled, [disabled]')]))));
  await page.getByRole('button', { name: /Thêm dòng/ }).click(); await page.waitForTimeout(2500);
  const row = page.locator('table').filter({ hasText: 'Tên điểm kho' }).locator('tbody tr').first();
  log('HÀNG', (await row.innerText()).replace(/\s+/g, ' '), '| cmm-select', await row.locator('cmm-select').count(), '| input', await row.locator('input').count());
  log('HEAD', (await page.locator('table').filter({ hasText: 'Tên điểm kho' }).locator('thead').innerText()).replace(/\s+/g, ' '));
  await page.screenshot({ path: __dirname + '/a-thamdo.png', fullPage: true });
};
