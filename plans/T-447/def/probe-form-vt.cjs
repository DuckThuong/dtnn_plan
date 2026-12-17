module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=QDNH&goods=VT&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(20000);
  log('URL', page.url().replace(BASE, ''));
  log('LABELS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('label')].map(l => l.innerText.trim()).filter(Boolean))));
  log('INPUT ids', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('input,textarea')].map(i => (i.id||i.name||i.placeholder||'?')+':'+i.type+(i.disabled?':dis':'')).slice(0,80))));
  log('BUTTONS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean))));
  log('TEXT', (await page.locator('body').innerText()).replace(/\n+/g,' | ').slice(0,2500));
  await page.screenshot({ path: __dirname + '/probe-form-vt.png' });
};
