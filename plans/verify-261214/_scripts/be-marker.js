'use strict';
// Dấu hiệu BE config-engine DEV đã có commit e943c93b8 (13/12 22:18, sau c1a9f1452): cấu hình form trả "displayDomain":"UNIT"
// cho ô UOM lưới GOODS của LNK. Chỉ đọc.
const path = require('path');
const fs = require('fs');
const { open, WEB } = require('./pw');
const OUT = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261214/PM-1995';

(async () => {
  const s = await open({ outDir: path.join(OUT) });
  const hits = [];
  s.page.on('response', async (r) => {
    const u = r.url();
    if (!/config-engine\/api/.test(u)) return;
    try {
      const t = await r.text();
      if (/"widget"/.test(t) && /"fieldKey"\s*:\s*"UOM"/.test(t)) {
        const m = t.match(/\{[^{}]*"fieldKey"\s*:\s*"UOM"[^{}]*\}/g) || [];
        hits.push({ url: u.replace(WEB, ''), status: r.status(), hasDisplayDomainKey: /"displayDomain"/.test(t), uomFields: m.map((x) => x.slice(0, 600)) });
      }
    } catch (_) { /* */ }
  });
  try {
    await s.page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/37880?docCode=LNK&mode=view', { waitUntil: 'domcontentloaded' });
    await s.page.waitForTimeout(12000);
  } finally {
    fs.writeFileSync(path.join(OUT, 'be-marker-e943c93b8.json'), JSON.stringify(hits, null, 2));
    for (const h of hits) console.log(h.url, h.status, 'displayDomain?', h.hasDisplayDomainKey, JSON.stringify(h.uomFields).slice(0, 700));
    await s.close();
    for (const f of ['network-blocked.json', 'network-api.json']) fs.renameSync(path.join(OUT, f), path.join(OUT, 'be-marker-' + f));
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
