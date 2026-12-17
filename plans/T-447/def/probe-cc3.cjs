module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=QDNH&goods=VT&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(20000);
  log('INPUT', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('input,textarea,cmm-select')].map(i => (i.id||i.tagName)+(i.disabled?':dis':'')+(i.className&&/disabled/.test(i.className)?':clsdis':'')).slice(0,40))));
  log('BUTTONS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean))));
  await page.screenshot({ path: __dirname + '/probe-cc3.png' });
};
