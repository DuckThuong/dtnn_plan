'use strict';
/* lần 3 — CHỈ GET: danh sách PNK của nhánh (import-serial/vouchers) theo Số QĐ, bằng admin_dtnn. */
const path = require('path');
const { open } = require('./pwh.js');
const OUT = process.argv[3] || path.resolve(__dirname, '..', 'PM-2062', 'lan-3');
const LIST = (process.argv[2] || 'QDNH/1968/2026/KV1').split(',');

(async () => {
  const s = await open({ outDir: OUT });
  const out = {};
  try {
    for (const no of LIST) {
      const r = await s.apiGet('/config-engine/api/business-minutes/import-serial/vouchers?decisionNo=' + encodeURIComponent(no));
      let d = r.text;
      try { const j = JSON.parse(r.text); d = j.data !== undefined ? j.data : j; } catch (_) { /* */ }
      out[no] = { http: r.status, rows: Array.isArray(d) ? d.map((x) => ({ id: x.docHeaderId, docNo: x.docNo, st: x.approvalStatus, qty: x.actualQty, serial: x.serialEnteredQty, serialDocId: x.serialDocId, serialDocNo: x.serialDocNo, editable: x.serialEditable, sh: x.storehouseName, goods: x.goodsName })) : d };
      console.log(no, r.status, JSON.stringify(out[no].rows).slice(0, 1500));
    }
  } finally {
    s.save('probe-vouchers-' + Date.now() + '.json', out);
    await s.browser.close();
  }
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
