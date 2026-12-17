module.exports = async (page) => {
  const grp = (l) => page.locator('.cmm-form-group', { has: page.locator('label', { hasText: l }) }).first();
  await grp('Số QĐ điều chuyển / giao NV nhập hàng').locator('p-select').first().click(); await page.waitForTimeout(2000);
  await page.locator('.p-select-option, li[role=option]').filter({hasText:'03/QĐ-CC-KV3'}).first().click(); await page.waitForTimeout(8000);
  const g = page.locator('table').filter({ hasText: 'Thành tiền' }).first();
  const row = g.locator('tbody tr').first();
  const cells = row.locator('td');
  console.log('PRICE CELL', (await cells.nth(6).innerHTML()).replace(/_ngcontent-[a-z0-9-]+=""/g,'').slice(0,700));
  console.log('QTY CELL', (await cells.nth(5).innerHTML()).replace(/_ngcontent-[a-z0-9-]+=""/g,'').slice(0,400));
};
