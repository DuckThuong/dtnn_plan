const { login, OUT, WEB } = require('./ui.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await page.goto(WEB + '/document-management/38206', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(3000);
  await page.locator('button').filter({ hasText: 'Gửi trình' }).first().click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: OUT + '/r4-gui-trinh.png' });
  console.log((await page.locator('button, [role=dialog] *').allInnerTexts()).map(s=>s.trim()).filter(x=>x&&x.length<60).slice(0,40).join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
