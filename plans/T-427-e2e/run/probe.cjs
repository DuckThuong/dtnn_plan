// Dò menu + màn danh sách (chỉ đọc). MENU=Thẻ kho | Thẻ kiểm kê
module.exports = async ({ page, log, reqs }) => {
  const OUT = process.env.OUT;
  await page.waitForTimeout(4000);
  const m = process.env.MENU || 'Thẻ kho';
  const parents = (process.env.PARENTS || '').split('>').filter(Boolean);
  for (const p of parents) { await page.getByText(p, { exact: true }).first().click(); await page.waitForTimeout(1200); }
  await page.getByText(m, { exact: true }).first().click(); await page.waitForTimeout(5000);
  log('> URL', page.url());
  log('> BUTTONS', JSON.stringify(await page.locator('button:visible').allTextContents()));
  log('> ROWS', JSON.stringify((await page.locator('tbody tr:visible').allTextContents()).slice(0, 8).map(s => s.replace(/\s+/g, ' ').slice(0, 250))));
  await page.screenshot({ path: `${OUT}/probe-${m.replace(/\s+/g, '-')}.png`, fullPage: true });
  log('> API', JSON.stringify(reqs.filter(r => /inventory/.test(r.u)).slice(-8)));
};
