'use strict';
const { open, OUT } = require('./lib.cjs');
const path = require('path');
(async () => {
  const { b, page, BASE } = await open(process.argv[2]);
  try {
    await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT?goods=MUOI&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);
    await page.getByText(process.argv[3], { exact: true }).first().click();
    await page.waitForTimeout(6000);
    console.log('URL', page.url());
    await page.screenshot({ path: path.join(OUT, process.argv[4]), fullPage: true });
    console.log((await page.evaluate(() => document.body.innerText)).replace(/\n+/g,' | ').slice(1200,5000));
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
