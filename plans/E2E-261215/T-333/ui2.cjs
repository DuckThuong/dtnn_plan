const path = require('path');
module.exports = async ({ page, log }) => {
  const shot = (n) => page.screenshot({ path: path.join(__dirname, n + '.png') });
  await page.goto('http://localhost:4400/storage/the-kho', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  const row = page.locator('tr', { hasText: 'TEST1_391' }).first();
  await row.locator('button, .pi, i, svg').first().click();
  await page.waitForTimeout(4000);
  await shot('ui-3-chi-tiet-the-2921');
  const b = page.getByRole('button', { name: /Xem văn bản/ }).first();
  log('xemvb count', await b.count());
  if (await b.count()) { await b.click(); await page.waitForTimeout(6000); await shot('ui-4-xem-van-ban-the-2921'); }
};
