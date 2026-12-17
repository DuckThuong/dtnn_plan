const { login, OUT, WEB } = require('./ui.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/38206?docCode=QDNH&mode=view&goods=LT&method=NHAP_DTHAU', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(8000);
  const row = page.locator('text=Lệnh nhập kho').first().locator('xpath=..');
  await row.locator('i, svg, button').last().click();
  await page.waitForTimeout(7000);
  await page.screenshot({ path: OUT + '/s4-lnk-form.png', fullPage: true });
  console.log(page.url().replace(WEB,''));
  console.log((await page.locator('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean).join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
