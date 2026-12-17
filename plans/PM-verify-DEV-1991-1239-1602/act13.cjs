module.exports = async (page) => {
  const grp = (l) => page.locator('.cmm-form-group', { has: page.locator('label', { hasText: l }) }).first();
  await grp('Số QĐ điều chuyển / giao NV nhập hàng').locator('p-select').first().click(); await page.waitForTimeout(2000);
  await page.locator('.p-select-option, li[role=option]').filter({hasText:'03/QĐ-CC-KV3'}).first().click(); await page.waitForTimeout(8000);
  const g = page.locator('table').filter({ hasText: 'Thành tiền' }).first();
  await g.scrollIntoViewIfNeeded();
  const rows = async () => JSON.stringify(await g.locator('tbody tr').evaluateAll(trs=>trs.map(r=>[...r.children].map(c=>(c.querySelector('input')?c.querySelector('input').value:c.innerText).replace(/\s+/g,' ').trim()))));
  console.log('ROWS', await rows());
  console.log('SELECTS', await g.locator('tbody tr').first().locator('p-select').count());
  await page.screenshot({path:'anh/bosung/tmp-after-qd.png'});
};
