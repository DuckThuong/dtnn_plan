// Thẻ kho: Tổng hợp thẻ qua menu (GHI). TAB = Lương thực và thực phẩm thiết yếu | Muối trắng | Vật tư
module.exports = async ({ page, log }) => {
  const OUT = process.env.OUT;
  const res = [];
  page.on('response', async (r) => { if (/bin-card\/summarize/.test(r.url())) { res.push({ url: r.url().replace(/^.*\/api\//, ''), status: r.status(), body: (await r.text()).slice(0, 3000) }); } });
  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.getByText('Sổ kho/Thẻ kho', { exact: true }).first().click(); await page.waitForTimeout(5000);
  if (process.env.TAB) { await page.getByRole('button', { name: process.env.TAB }).first().click(); await page.waitForTimeout(3000); }
  await page.getByRole('button', { name: /Tổng hợp thẻ/ }).first().click();
  for (let i = 0; i < 20 && !res.length; i++) await page.waitForTimeout(1000);
  await page.waitForTimeout(2500);
  log('> SUMMARIZE', JSON.stringify(res));
  log('> TOAST', JSON.stringify(await page.locator('.p-toast-message:visible, .p-dialog:visible').allTextContents()));
  await page.screenshot({ path: `${OUT}/tk-1-tong-hop.png`, fullPage: true });
  log('> ROWS', JSON.stringify((await page.locator('tbody tr:visible').allTextContents()).slice(0, 6).map(s => s.replace(/\s+/g, ' ').slice(0, 300))));
};
