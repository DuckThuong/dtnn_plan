module.exports = async (page) => {
  const line = page.locator('.wf-tree-label-line').filter({ hasText: 'Phiếu nhập kho' }).locator('visible=true').first();
  await line.locator('button').first().click(); await page.waitForTimeout(9000);
  console.log('AFTER', page.url());
  const grp = (l) => page.locator('.cmm-form-group', { has: page.locator('label', { hasText: l }) }).first();
  console.log('QD', await grp('Số QĐ giao NV nhập hàng').locator('p-select').first().innerText().catch(()=>'?'));
  const g = page.locator('table').filter({ hasText: 'Thành tiền' }).first();
  await g.scrollIntoViewIfNeeded();
  await g.locator('tbody tr').first().locator('p-select').first().click(); await page.waitForTimeout(2500);
  console.log('GOODS OPTS', JSON.stringify(await page.locator('.p-select-option, li[role=option]').allInnerTexts()));
  await page.locator('.p-select-option, li[role=option]').first().click(); await page.waitForTimeout(5000);
  const rowTxt = async () => JSON.stringify(await g.locator('tbody tr').first().locator('td').evaluateAll(tds=>tds.map(c=>(c.querySelector('input')?c.querySelector('input').value:c.innerText).replace(/\s+/g,' ').trim())));
  console.log('ROW1', await rowTxt());
  // mở danh sách đơn giá
  const cells = g.locator('tbody tr').first().locator('td');
  const n = await cells.count();
  for (let i=0;i<n;i++){ if (await cells.nth(i).locator('p-select').count() && i>1){ await cells.nth(i).locator('p-select').first().click(); await page.waitForTimeout(2000); console.log('PRICE OPTS col',i, JSON.stringify(await page.locator('.p-select-option, li[role=option]').allInnerTexts())); await page.screenshot({path:'anh/bosung/pnk-dcnb-them-moi-ds-don-gia.png'}); await page.locator('.p-select-option, li[role=option]').first().click().catch(()=>{}); await page.waitForTimeout(3000); break; } }
  const q = g.locator('tbody tr').first().locator('input[type=text], input').first();
  console.log('ROW2', await rowTxt());
};
