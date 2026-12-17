'use strict';
const { open, OUT } = require('./lib.cjs');
const path = require('path');
(async () => {
  const { b, page, BASE } = await open('DEV_ACC_LUONG_CHICUC2');
  try {
    await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/' + process.argv[2] + '?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(8000);
    await page.screenshot({ path: path.join(OUT, process.argv[3]) });
    console.log('ok');
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });

