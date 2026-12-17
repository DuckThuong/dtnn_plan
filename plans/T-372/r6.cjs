const { login, OUT, WEB } = require('./ui.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await page.goto(WEB + '/document-management/38206', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(3000);
  await page.locator('button').filter({ hasText: 'Gửi trình' }).first().click();
  await page.waitForTimeout(1500);
  await page.locator('[role=dialog] button').filter({ hasText: 'Xác nhận' }).click();
  await page.waitForTimeout(4000);
  await page.locator('[role=dialog] [role=combobox]').first().click();
  await page.waitForTimeout(1500);
  console.log((await page.locator('[role=option]').allInnerTexts()).map(s=>s.trim()).join('\n'));
  await page.screenshot({ path: OUT + '/r6-opts.png' });
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
