'use strict';
const { open } = require('./lib.cjs');
(async () => {
  const uk = process.argv[2];
  const { b, page, BASE } = await open(uk);
  try {
    for (const g of ['LT','MUOI','VT']) for (const m of ['NHAP_DTHAU','NHAP_TTIEP','NHAP_DCNB','NHAP_CLKK','NHAP_KHAC']) {
      await page.goto(BASE + `/document-dynamic/menu/NHAP_HANG_QT?goods=${g}&method=${m}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(3500);
      const t = await page.evaluate(() => { const m = document.body.innerText.match(/Tổng số:\s*(\d+)/); return m ? m[1] : '?'; });
      console.log(g, m, t);
    }
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
