// T-449 thăm dò menu cây Quản lý nhập hàng (chỉ đọc).
module.exports = async ({ page, log, BASE }) => {
  const t = (x) => page.getByText(x, { exact: true }).first();
  await page.goto(BASE + '/');
  await t('Quản lý nhập hàng').waitFor({ timeout: 180000 }); await page.waitForTimeout(3000);
  await t('Quản lý nhập hàng').click(); await page.waitForTimeout(3000);
  await t('Nhập hàng').click(); await page.waitForTimeout(3000);
  const dump = async (tag) => log(tag, (await page.locator('body').innerText()).split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 80).join(' | ').slice(0, 1500));
  await dump('SAU Nhập hàng');
  const g = (process.env.GOODS || 'Muối');
  await t(g).click(); await page.waitForTimeout(3500); await dump('SAU ' + g);
};
