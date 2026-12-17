'use strict';
// Mở ô chọn "Đơn giá" ở dòng 1 lưới hàng để chụp danh sách mức giá. Không Lưu.
module.exports = async (page) => {
  const idx = await page.evaluate(() => {
    const h = [...document.querySelectorAll('th')].find((e) => /Thành tiền/i.test(e.innerText));
    const heads = [...h.closest('table').querySelectorAll('thead th')].map((e) => e.innerText.trim());
    return heads.findIndex((t) => /^Đơn giá$/i.test(t.replace(/\s*\*$/, '')));
  });
  const tbl = page.locator('table', { has: page.locator('th', { hasText: 'Thành tiền' }) }).first();
  const cell = tbl.locator('tbody tr').first().locator('td').nth(idx);
  await cell.scrollIntoViewIfNeeded();
  await cell.locator('p-select').first().click();
  await page.waitForTimeout(1500);
  const opts = await page.locator('.p-select-option, li[role=option]').allInnerTexts();
  console.log('OPEN Đơn giá options:', JSON.stringify(opts));
  await page.screenshot({ path: require('path').join(__dirname, (process.env.SHOT || 'open') + '-dropdown.png') });
};
