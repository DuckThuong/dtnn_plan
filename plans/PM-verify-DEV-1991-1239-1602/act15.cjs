module.exports = async (page) => {
  const grp = (l) => page.locator('.cmm-form-group', { has: page.locator('label', { hasText: l }) }).first();
  await grp('Số QĐ điều chuyển / giao NV nhập hàng').locator('p-select').first().click(); await page.waitForTimeout(2000);
  await page.locator('.p-select-option, li[role=option]').filter({hasText:'03/QĐ-CC-KV3'}).first().click(); await page.waitForTimeout(8000);
  const g = page.locator('table').filter({ hasText: 'Thành tiền' }).first();
  const row = g.locator('tbody tr').first(); const cells = row.locator('td');
  const dump = async (t) => console.log(t, JSON.stringify(await cells.evaluateAll(tds=>tds.map(c=>(c.querySelector('input')?c.querySelector('input').value:c.innerText).replace(/\s+/g,' ').trim()))));
  await dump('TRUOC');
  const inp = cells.nth(5).locator('input').first();
  await inp.click(); await inp.fill('5000'); await inp.press('Tab'); await page.waitForTimeout(4000);
  await dump('SAU_NHAP_5000');
  await cells.nth(6).click(); await page.waitForTimeout(1500);
  console.log('PRICE SELECT?', await cells.nth(6).locator('p-select').count());
  await page.evaluate(() => { document.querySelectorAll('*').forEach((e) => { if (e.scrollWidth > e.clientWidth + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowX)) e.scrollLeft = e.scrollWidth; }); });
  await g.scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
  await page.screenshot({path:'anh/bosung/pnk-dcnb-them-moi-luoi-cuoi.png'});
};
