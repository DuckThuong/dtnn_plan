// T-448 ca C thăm dò: mở bản 38296 (KHÔNG Lưu), xem Đơn vị ban hành sửa được không.
module.exports = async ({ page, log, BASE }) => {
  const id = process.env.ID;
  await page.route(/\/(submit|save-and-submit|approve|reject|cancel|start|finish|start-execution|finish-execution)(\?.*)?$/i, (route) => route.abort());
  await page.goto(BASE + `/document-management/${id}/view`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  log('URL', page.url().replace(BASE, ''));
  log('NÚT', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean))));
  const dump = () => page.evaluate(() => [...document.querySelectorAll('.document-management-detail__field, div.cmm-form-group')].map(g => [(g.querySelector('label') || {}).innerText, ((g.querySelector('.p-select-label') || {}).innerText || '').trim(), !!g.querySelector('.p-disabled, .p-select-disabled, [disabled]')]));
  log('VIEW', JSON.stringify(await dump()));
  const sua = page.locator('button', { hasText: /^\s*Chỉnh sửa\s*$/ });
  log('số nút Sửa', await sua.count());
  if (await sua.count()) { await sua.first().evaluate(el => el.click()); await page.waitForTimeout(8000); log('URL sau Sửa', page.url().replace(BASE, '')); log('SỬA', JSON.stringify(await dump())); log('NÚT', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean)))); }
  await page.screenshot({ path: __dirname + '/c-thamdo.png', fullPage: true });
};
