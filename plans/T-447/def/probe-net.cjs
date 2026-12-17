module.exports = async ({ page, log, BASE }) => {
  page.on('response', async (r) => { const u = r.url(); if (/field-options|render|options/.test(u)) { let b=''; try { b=(await r.text()).slice(0,600); } catch {} log('RESP', r.status(), u.replace(BASE,'').slice(0,120), b.replace(/\s+/g,' ')); } });
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=QDNH&goods=VT&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(20000);
  const g = page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: 'Cấp đơn vị ban hành' }) }).first();
  await g.locator('cmm-select .p-select, cmm-select').first().click({ timeout: 10000 }).catch(e => log('click lỗi', e.message.split('\n')[0]));
  await page.waitForTimeout(3000);
  log('HTML sel', await g.locator('cmm-select').first().evaluate(e => e.outerHTML.slice(0, 1500)));
  log('BODY overlays', await page.evaluate(() => document.body.innerHTML.match(/p-select-(overlay|list|option)[^"]*/g)?.slice(0,8)));
};
