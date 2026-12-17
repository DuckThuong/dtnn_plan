const { login, OUT, WEB } = require('./ui.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await page.setViewportSize({ width: 1700, height: 2400 });
  await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=LT&method=NHAP_DTHAU&treeRoot=38049', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(9000);
  await page.screenshot({ path: OUT + '/s5-lnk-full.png' });
  console.log(await page.evaluate(() => Array.from(document.querySelectorAll('label')).map(l=>l.textContent.trim().replace(/\s+/g,' ')+'['+(l.getAttribute('for')||'')+']').join('\n')));
  console.log((await page.locator('thead th').allInnerTexts()).map(s=>s.trim()).join(' | '));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
