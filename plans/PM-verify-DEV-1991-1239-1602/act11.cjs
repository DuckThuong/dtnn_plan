module.exports = async (page) => {
  const grp = (l) => page.locator('.cmm-form-group', { has: page.locator('label', { hasText: l }) }).first();
  await grp('Số QĐ điều chuyển / giao NV nhập hàng').locator('p-select').first().click(); await page.waitForTimeout(2000); console.log('QD OPTS', JSON.stringify(await page.locator('.p-select-option, li[role=option]').allInnerTexts())); await page.locator('.p-select-option, li[role=option]').filter({hasText:'03/QĐ-CC-KV3'}).first().click(); await page.waitForTimeout(7000);
  const g = page.locator('table').filter({ hasText: 'Thành tiền' }).first();
  await g.scrollIntoViewIfNeeded();
  const row = g.locator('tbody tr').first();
  const rowTxt = async () => JSON.stringify(await row.locator('td').evaluateAll(tds=>tds.map(c=>(c.querySelector('input')?c.querySelector('input').value:c.innerText).replace(/\s+/g,' ').trim())));
  await row.locator('p-select').first().click(); await page.waitForTimeout(2500);
  console.log('GOODS OPTS', JSON.stringify(await page.locator('.p-select-option, li[role=option]').allInnerTexts()));
  await page.locator('.p-select-option, li[role=option]').first().click(); await page.waitForTimeout(5000);
  console.log('ROW1', await rowTxt());
  const cells = row.locator('td'); const n = await cells.count(); let pc=-1;
  for (let i=2;i<n;i++){ if (await cells.nth(i).locator('p-select').count()) { pc=i; break; } }
  console.log('price col', pc);
  if (pc>=0) { await cells.nth(pc).locator('p-select').first().click(); await page.waitForTimeout(2500); console.log('PRICE OPTS', JSON.stringify(await page.locator('.p-select-option, li[role=option]').allInnerTexts())); await page.screenshot({path:'anh/bosung/pnk-dcnb-them-moi-ds-don-gia.png'}); await page.locator('.p-select-option, li[role=option]').first().click().catch(()=>{}); await page.waitForTimeout(3000); }
  // nhập SL thực nhập 1000 (chỉ trên form, không Lưu)
  for (let i=0;i<n;i++){ const inp = cells.nth(i).locator('input'); if (await inp.count() && !(await cells.nth(i).locator('p-select').count())) { await inp.first().fill('1000'); await inp.first().blur(); break; } }
  await page.waitForTimeout(4000);
  console.log('ROW2', await rowTxt());
  await row.scrollIntoViewIfNeeded();
};

