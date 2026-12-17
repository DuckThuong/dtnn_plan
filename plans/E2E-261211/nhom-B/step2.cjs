'use strict';
const { open, OUT } = require('./lib.cjs');
const path = require('path');
(async () => {
  const { b, page, BASE, reqs } = await open('DEV_ACC_LUONG_CHICUC2');
  try {
    await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/30798?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(7000);
    await page.locator('.wf-tree-addicon button').first().click();
    await page.waitForTimeout(6000);
    console.log('URL', page.url());
    await page.screenshot({ path: path.join(OUT, 'after-add.png'), fullPage: true });
    console.log((await page.evaluate(() => document.body.innerText)).replace(/\n+/g,' | ').slice(900,4500));
    console.log('WRITES', JSON.stringify(reqs));
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
