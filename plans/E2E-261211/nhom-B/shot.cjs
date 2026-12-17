'use strict';
const { open, OUT } = require('./lib.cjs');
const path = require('path');
(async () => {
  const { b, page, BASE } = await open(process.argv[2]);
  try {
    await page.goto(BASE + process.argv[3], { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);
    await page.screenshot({ path: path.join(OUT, process.argv[4] || 'shot.png') });
    console.log((await page.evaluate(() => document.querySelector('main, .content, body').innerText)).replace(/\n+/g,' | ').slice(0,3000));
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
