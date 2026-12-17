// T-389: dò cây tiến trình QĐ 20/QĐ-CC-KV3 (chỉ đọc) để lấy nhãn bước + chứng từ BBGN
module.exports = async ({ page, log, BASE }) => {
  const click = async (loc) => { await loc.click(); await page.waitForTimeout(3000); };
  await page.goto(BASE + '/');
  await page.getByText('Quản lý nhập hàng', { exact: true }).first().waitFor({ timeout: 120000 });
  await page.waitForTimeout(3000);
  await click(page.getByText('Quản lý nhập hàng', { exact: true }).first());
  await click(page.getByText('Nhập hàng', { exact: true }).first());
  await click(page.getByText('Lương thực', { exact: true }).first());
  await click(page.getByText('Nhập khác', { exact: true }).first());
  await click(page.getByText('20/QĐ-CC-KV3', { exact: true }).first());
  await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 120000 });
  await page.waitForTimeout(6000);
  const tree = page.locator('cdtnn-process-tree').first();
  log((await tree.innerText()).split('\n').filter((l) => l.trim()).join(' | '));
};
