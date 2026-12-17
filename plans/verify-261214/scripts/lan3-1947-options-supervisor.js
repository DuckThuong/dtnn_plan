'use strict';
/* PM-1947 lần 3 — CHỈ ĐỌC: mở BKCH 19273 (xem), bắt field-options/batch; tìm danh sách chọn ô SUPERVISOR_USER có thukho_luong /
 * admin_dtnn không (để biết đổi lại về thukho_luong có được không TRƯỚC khi ghi). */
const fs = require('fs'); const path = require('path');
const { open, WEB } = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-1947', 'lan-3', 'options-supervisor');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const s = await open({ outDir: OUT });
  const { page } = s;
  const hits = [];
  page.on('response', async (res) => {
    if (!/field-options\/batch/.test(res.url())) return;
    try {
      const req = JSON.parse(res.request().postData() || '{}');
      const body = JSON.parse(await res.text());
      const items = (req.items || req || []);
      const data = body.data || [];
      (Array.isArray(items) ? items : []).forEach((it, i) => {
        if (!/SUPERVISOR|DELIVERER_USER/i.test(JSON.stringify(it).slice(0, 300))) return;
        const opts = (data[i] && (data[i].options || data[i])) || [];
        const vals = Array.isArray(opts) ? opts.map((o) => o.value) : [];
        hits.push({ item: JSON.stringify(it).slice(0, 300), count: vals.length, thukho: vals.includes('thukho_luong'), admin: vals.includes('admin_dtnn'), sample: vals.slice(0, 10) });
      });
    } catch (e) { hits.push({ err: e.message }); }
  });
  try {
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/19273?docCode=BKCH&mode=view&goods=MUOI&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(15000);
  } finally {
    fs.writeFileSync(path.join(OUT, 'hits.json'), JSON.stringify({ hits, blocked: s.blocked }, null, 2), 'utf8');
    console.log(JSON.stringify(hits, null, 1));
    await s.close();
  }
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
