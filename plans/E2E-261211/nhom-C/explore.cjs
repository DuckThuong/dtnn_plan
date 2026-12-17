'use strict';
// Dò giao diện (chỉ đọc). Dùng: node explore.cjs <ENV_PREFIX> <url> [văn bản cần bấm]
const { open, OUT } = require('./lib.cjs');
const path = require('path');
(async () => {
  const uk = process.argv[2] || 'DEV_ACC_LUONG_CB_CC2';
  const url = process.argv[3] || '/document-dynamic/menu/NHAP_HANG_QT?goods=LT&method=NHAP_DCNB';
  const click = process.argv[4];
  const { b, page, BASE } = await open(uk);
  try {
    await page.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(7000);
    if (click) { await page.getByText(click, { exact: true }).first().click(); await page.waitForTimeout(7000); }
    console.log('URL', page.url());
    await page.screenshot({ path: path.join(OUT, 'explore-page.png'), fullPage: false });
    const t = await page.evaluate(() => Array.from(document.querySelectorAll('main button, main [role=tab], main a, .p-tab, .content button')).map((e) => (e.innerText || '').trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 60));
    console.log(t.join(' | '));
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
