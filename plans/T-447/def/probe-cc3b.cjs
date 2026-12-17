module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=QDNH&goods=VT&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(20000);
  const g = page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: 'Cấp đơn vị ban hành' }) }).first();
  log('cmm-select count in group', await g.locator('cmm-select').count());
  await g.locator('cmm-select').first().click({ force: true, timeout: 10000 }).catch(e => log('click lỗi', e.message.split('\n')[0]));
  await page.waitForTimeout(2000);
  log('OVERLAY', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[class*=overlay],[class*=panel],[role=listbox],[role=option]')].map(e => e.tagName+'.'+String(e.className).slice(0,60)+':'+e.innerText.trim().slice(0,80)).slice(0,15))));
  await page.screenshot({ path: __dirname + '/probe-cc3b.png' });
};
