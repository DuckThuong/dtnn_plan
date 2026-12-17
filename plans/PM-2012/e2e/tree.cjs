'use strict';
// Bấm node cây TREE_TEXT (lần xuất hiện thứ TREE_IDX), rồi nếu có nút "Thêm mới"/"Tạo mới" thì bấm. Không Lưu.
module.exports = async (page) => {
  const n = page.getByText(process.env.TREE_TEXT, { exact: true }).nth(Number(process.env.TREE_IDX || 0));
  await n.click(); await page.waitForTimeout(6000);
  console.log('AFTER TREE', page.url());
  const add = page.locator('button').filter({ hasText: /Thêm mới|Tạo mới|Lập mới/ }).first();
  if (await add.count()) { await add.click(); await page.waitForTimeout(8000); console.log('AFTER ADD', page.url()); }
  const sel = await page.evaluate(() => [...document.querySelectorAll('p-select')].map((s) => (s.closest('.cmm-form-group')?.querySelector('label')?.innerText || '') + ':' + s.className.includes('p-disabled') + ':' + s.innerText.trim().slice(0, 40)));
  console.log('SEL', JSON.stringify(sel));
};
