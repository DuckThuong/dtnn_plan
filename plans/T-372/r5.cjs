const { login, OUT, WEB } = require('./ui.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  const net=[]; page.on('response', async r=>{ const q=r.request(); if(q.method()!=='GET'){ let t=''; try{t=(await r.text()).slice(0,300)}catch{} net.push(q.method()+' '+r.url().replace(WEB,'')+' '+r.status()+' '+t);} });
  await page.goto(WEB + '/document-management/38206', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(3000);
  await page.locator('button').filter({ hasText: 'Gửi trình' }).first().click();
  await page.waitForTimeout(1500);
  await page.locator('[role=dialog] button').filter({ hasText: 'Xác nhận' }).click();
  await page.waitForTimeout(6000);
  await page.screenshot({ path: OUT + '/r5-sau-gui.png' });
  console.log(net.join('\n'));
  console.log((await page.locator('.p-toast, [role=alert], .p-message').allInnerTexts()).join(' | ').slice(0,400));
  console.log((await page.locator('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean).join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
