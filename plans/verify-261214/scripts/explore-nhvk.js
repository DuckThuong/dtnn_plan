'use strict';
/* Mở màn NHVK (URL trong PM-2061) bằng luong_chicuc3 — CHỈ ĐỌC. Ghi ảnh + text + danh sách nút. */
const path = require('path');
const { open, WEB } = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2061');

(async () => {
  const s = await open({ userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD', outDir: OUT });
  const { page } = s;
  try {
    const url = WEB + (process.argv[2] || '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=NHVK&treeNode=chi-cuc-1-sp_NHVK&goods=VT&method=NHAP_DCNB&treeRoot=37570');
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    await page.screenshot({ path: path.join(OUT, 'explore-1.png'), fullPage: true });
    const buttons = await page.locator('button:visible').evaluateAll((els) => els.map((e) => ({ t: (e.innerText || e.getAttribute('title') || e.getAttribute('aria-label') || '').trim(), dis: e.disabled })).filter((b) => b.t));
    s.save('explore-buttons.json', buttons);
    s.save('explore-text.txt', await page.locator('body').innerText());
    console.log('URL', page.url());
    console.log(JSON.stringify(buttons));
  } finally {
    await s.close();
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
