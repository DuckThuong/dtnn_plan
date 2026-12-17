const pick = async (page, label, text, log) => {
  const g = page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: label }) }).first();
  await g.locator('cmm-select').first().click(); await page.waitForTimeout(1500);
  const opts = await page.locator('.p-select-option, li[role=option], .p-select-list li').allInnerTexts(); log('OPT', label, JSON.stringify(opts.map(s=>s.trim()).slice(0,25)));
  if (text) { await page.locator('.p-select-option, li[role=option]').filter({ hasText: text }).first().click(); await page.waitForTimeout(3500); } else await page.keyboard.press('Escape');
};
module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=QDNH&goods=VT&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(20000);
  await pick(page, 'Cấp đơn vị ban hành', 'Chi cục', log);
  await pick(page, 'Loại văn bản', null, log);
  await pick(page, 'Đơn vị ban hành', null, log);
  log('LABELS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('label')].map(l => l.innerText.trim()).filter(Boolean))));
  log('BUTTONS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.innerText.trim()).filter(Boolean))));
  await page.screenshot({ path: __dirname + '/probe-form-vt2.png' });
};
