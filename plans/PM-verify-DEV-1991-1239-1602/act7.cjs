module.exports = async (page) => {
  const grp = page.locator('.cmm-form-group', { has: page.locator('label', { hasText: 'Số QĐ giao NV nhập hàng' }) }).first();
  await grp.locator('p-select').first().click(); await page.waitForTimeout(2000);
  const opts = await page.locator('.p-select-option, li[role=option]').allInnerTexts(); console.log('QD OPTS', JSON.stringify(opts));
  await page.locator('.p-select-option, li[role=option]').filter({hasText:'03/QĐ-CC-KV3'}).first().click(); await page.waitForTimeout(7000);
  const g = page.locator('table').filter({ hasText: 'Thành tiền' }).first();
  await g.scrollIntoViewIfNeeded();
  await g.locator('tbody tr').first().locator('p-select').first().click(); await page.waitForTimeout(2000);
  console.log('GOODS OPTS', JSON.stringify(await page.locator('.p-select-option, li[role=option]').allInnerTexts()));
  await page.locator('.p-select-option, li[role=option]').first().click(); await page.waitForTimeout(5000);
  console.log('ROW', JSON.stringify(await g.locator('tbody tr').first().locator('td').evaluateAll(tds=>tds.map(c=>(c.querySelector('input')?c.querySelector('input').value:c.innerText).trim()))));
};

