module.exports = async ({ page, log, BASE }) => {
  const out = __dirname;
  const click = async (loc) => { await loc.click(); await page.waitForTimeout(3000); };
  await page.setViewportSize({ width: 1600, height: 1100 });
  await page.goto(BASE + '/');
  await page.getByText('Quản lý nhập hàng', { exact: true }).first().waitFor({ timeout: 120000 });
  await page.waitForTimeout(3000);
  await click(page.getByText('Quản lý nhập hàng', { exact: true }).first());
  await click(page.getByText('Nhập hàng', { exact: true }).first());
  await click(page.getByText('Lương thực', { exact: true }).first());
  await click(page.getByText('Nhập khác', { exact: true }).first());
  await page.screenshot({ path: out + '/ui-list.png' });
  const body = await page.locator('body').innerText();
  log('LIST has 20:', body.includes('20/QĐ-CC-KV3'), ' 27:', body.includes('27/QĐ-CC-KV3'), ' 391:', body.includes('391/QĐ-CDTNN'));
  const qd = page.getByText('27/QĐ-CC-KV3', { exact: true }).first();
  const search = page.locator('input[placeholder*="Tìm kiếm"]').first();
  if (!(await qd.count()) && (await search.count())) { await search.fill('27/QĐ-CC-KV3'); await search.press('Enter'); await page.waitForTimeout(5000); }
  await click(page.getByText('27/QĐ-CC-KV3', { exact: true }).first());
  await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 120000 });
  await page.waitForTimeout(6000);
  log('URL', page.url().replace(BASE, ''));
  await page.screenshot({ path: out + '/ui-tree.png', fullPage: true });
  const tree = page.locator('cdtnn-process-tree').first();
  log('TREE TEXT', (await tree.innerText()).replace(/\n+/g, ' | ').slice(0, 1500));
  log('ARIA', JSON.stringify(await page.locator('button[aria-label]').evaluateAll(e => e.map(x => x.getAttribute('aria-label')).slice(0, 40))));
};
