'use strict';
const { open, OUT } = require('./lib.cjs');
const path = require('path');
(async () => {
  const uk = process.argv[2] || 'DEV_ACC_LUONG_CHICUC2';
  const url = process.argv[3] || '/';
  const { b, page, BASE } = await open(uk);
  try {
    await page.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);
    console.log('URL', page.url());
    await page.screenshot({ path: path.join(OUT, 'explore.png') });
    const t = await page.evaluate(() => Array.from(document.querySelectorAll('a, button, [role=menuitem]')).map((e) => (e.innerText || '').trim().replace(/\s+/g, ' ') + '→' + (e.getAttribute('href')||'')).filter((s) => s.length > 2).slice(0, 80));
    console.log(t.join('\n'));
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
