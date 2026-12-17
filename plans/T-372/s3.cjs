const { login, OUT, WEB } = require('./ui.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  const net=[]; page.on('response', async r=>{ const q=r.request(); if(q.method()!=='GET' && !/search|field-options/.test(r.url())){ let t=''; try{t=(await r.text()).slice(0,200)}catch{} net.push(q.method()+' '+r.url().replace(WEB,'')+' '+r.status()+' '+t);} });
  await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/38206?docCode=QDNH&mode=view&goods=LT&method=NHAP_DTHAU', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(8000);
  const row = page.locator('text=DTNN khu vực I').first().locator('xpath=..');
  await row.locator('i, svg, button').first().click();
  await page.waitForTimeout(2000);
  await page.locator('[role=dialog] button').filter({ hasText: 'Xác nhận' }).click();
  await page.waitForTimeout(7000);
  await page.screenshot({ path: OUT + '/s3-sau-bat-dau.png', fullPage: true });
  console.log(page.url().replace(WEB,''));
  console.log(net.join('\n'));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
