module.exports = async ({ page, log, BASE }) => {
  const out = process.env.OUT || __dirname;
  const click = async (loc) => { await loc.click(); await page.waitForTimeout(3000); };
  await page.goto(BASE + '/');
  await page.getByText('Quản lý nhập hàng', { exact: true }).first().waitFor({ timeout: 150000 }); await page.waitForTimeout(3000);
  await click(page.getByText('Quản lý nhập hàng', { exact: true }).first());
  await click(page.getByText('Nhập hàng', { exact: true }).first());
  await click(page.getByText(process.env.GOODS || 'Lương thực', { exact: true }).first());
  await click(page.getByText('Điều chuyển nội bộ', { exact: true }).first());
  const qd = process.env.QD || '1311/QĐ-CC-HN';
  const search = page.locator('input[placeholder*="Tìm kiếm"]').first();
  if (!(await page.getByText(qd, { exact: true }).count()) && (await search.count())) { await search.fill(qd); await search.press('Enter'); await page.waitForTimeout(5000); }
  log('QD count', await page.getByText(qd, { exact: true }).count());
  await click(page.getByText(qd, { exact: true }).first());
  await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(6000);
  const tree = page.locator('cdtnn-process-tree').first();
  log('TREE', (await tree.innerText()).replace(/\n+/g, ' | ').slice(0, 1500));
  log('plus buttons', JSON.stringify(await page.locator('button[aria-label^="Thêm mới"]').evaluateAll(els => els.map(e => e.getAttribute('aria-label')))));
  await page.screenshot({ path: out + '/probe-tree.png' });
};
