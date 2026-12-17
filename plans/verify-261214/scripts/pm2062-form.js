'use strict';
/* PM-2062: mở màn NHVK (luong_chicuc3), chọn PNK/0008, ghi các response API có chứa STOREHOUSE_ID (cấu hình form đã nạp ô ẩn?
 * nguồn SQL trả kho gì?) — CHỈ ĐỌC. */
const fs = require('fs');
const path = require('path');
const { open, WEB } = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2062');

(async () => {
  const s = await open({ userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD', outDir: OUT });
  const { page } = s;
  const hits = [];
  page.on('response', async (res) => {
    const u = res.url();
    if (!/\/api\//.test(u)) return;
    try {
      const t = await res.text();
      if (t.includes('STOREHOUSE_ID')) {
        const i = t.indexOf('STOREHOUSE_ID');
        hits.push({ method: res.request().method(), url: u, status: res.status(), reqBody: (res.request().postData() || '').slice(0, 600), around: t.slice(Math.max(0, i - 300), i + 500) });
      }
    } catch (_) { /* bỏ qua */ }
  });
  try {
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=NHVK&treeNode=chi-cuc-1-sp_NHVK&goods=VT&method=NHAP_DCNB&treeRoot=37570', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    await page.locator('tr', { hasText: 'PNK/0008/2026/CC-KV3' }).first().click();
    await page.waitForTimeout(8000);
  } finally {
    fs.writeFileSync(path.join(OUT, 'form-storehouse-hits.json'), JSON.stringify({ hits, blocked: s.blocked }, null, 2), 'utf8');
    console.log(JSON.stringify(hits.map((h) => ({ m: h.method, u: h.url, st: h.status, around: h.around.slice(0, 700) })), null, 1));
    console.log('blocked', JSON.stringify(s.blocked));
    await s.close();
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
