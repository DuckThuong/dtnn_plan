const { login, OUT, WEB } = require('./ui.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await page.goto(WEB + '/document-management/38206', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(3000);
  console.log((await page.locator('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean).join(' | '));
  await page.screenshot({ path: OUT + '/r3.png' });
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
