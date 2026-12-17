// Chụp UI FE :4400 (chỉ đọc). Thẻ kho: mở thẻ TK-2026/998 (id 2921) → Xem văn bản; In sổ.
const path = require('path');
module.exports = async ({ page, log }) => {
  const shot = (n) => page.screenshot({ path: path.join(__dirname, n + '.png'), fullPage: false });
  await page.goto('http://localhost:4400/storage/the-kho', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  await shot('ui-1-danh-sach');
  const btns = await page.locator('button').allInnerTexts();
  log('BUTTONS', JSON.stringify(btns.map((t) => t.trim()).filter(Boolean).slice(0, 40)));
  const inSo = page.getByRole('button', { name: /In sổ/ }).first();
  if (await inSo.count()) { await inSo.click(); await page.waitForTimeout(3000); await shot('ui-2-in-so-popup'); log('INSO popup opened'); }
};
