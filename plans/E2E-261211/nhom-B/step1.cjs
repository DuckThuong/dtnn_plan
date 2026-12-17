'use strict';
const { open, OUT } = require('./lib.cjs');
const path = require('path');
(async () => {
  const { b, page, BASE, reqs } = await open('DEV_ACC_LUONG_CHICUC2');
  try {
    await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/30798?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(7000);
    const plus = page.locator('text=Chi cục DTNN khu vực II').first();
    const box = await page.evaluate(() => { const el = [...document.querySelectorAll('*')].find(e => e.children.length===0 && (e.textContent||'').trim()==='Chi cục DTNN khu vực II'); return el ? el.parentElement.outerHTML.slice(0,800) : 'no'; });
    console.log(box);
    await page.screenshot({ path: path.join(OUT, 'tree-280.png') });
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
