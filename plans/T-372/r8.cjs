const { login, OUT, WEB } = require('./ui.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  const net=[]; page.on('response', async r=>{ const q=r.request(); if(q.method()!=='GET' && !/search|field-options|first-step/.test(r.url())){ let t=''; try{t=(await r.text()).slice(0,300)}catch{} net.push(q.method()+' '+r.url().replace(WEB,'')+' '+r.status()+' '+t);} });
  await page.goto(WEB + '/document-management/38206', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(3000);
  await page.locator('button').filter({ hasText: 'Gửi trình' }).first().click();
  await page.waitForTimeout(1500);
  await page.locator('[role=dialog] button').filter({ hasText: 'Xác nhận' }).click();
  await page.waitForTimeout(4000);
  const cb = page.locator('[role=dialog] [role=combobox]');
  await cb.first().click(); await page.waitForTimeout(1200);
  await page.locator('[role=option]').filter({ hasText: 'e2e261114.cct' }).first().click();
  await page.waitForTimeout(1500);
  await cb.nth(1).click(); await page.waitForTimeout(1000);
  await page.locator('[role=option]').filter({ hasText: 'Ký (giả lập)' }).first().click(); await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + '/r8-truoc-xn.png' });
  await page.locator('[role=dialog] button').filter({ hasText: 'Xác nhận' }).click(); await page.waitForTimeout(8000);
  console.log(net.join('\n'));
  console.log((await page.locator('.p-toast, [role=alert]').allInnerTexts()).join(' | ').slice(0,300));
  await page.screenshot({ path: OUT + '/r8-sau-xn.png' });
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });

