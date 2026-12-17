#!/usr/bin/env node
/* T-416: in PDF ca ≥ 2 ĐVT KHÔNG tạo chứng từ — POST /business-minutes/render-preview (không ghi CSDL/MinIO, không cấp số).
 * Dữ liệu = BBGN 37512 (GET), dòng 2 đổi UOM sang UOM2 (mặc định 1). Ghi PDF + body đã gửi.
 * node render-preview-2dvt.js <tệp pdf ra> */
'use strict';
const fs = require('fs');
const { bearer, BASE } = require('../../../tools/dev-sql-runner/dev-api.js');
const P = '/config-engine/api/business-minutes';

(async () => {
  const out = process.argv[2] || __dirname + '/bbgn-37512-2dvt-preview.pdf';
  const t = await bearer();
  const g = await fetch(BASE + P + '/' + (process.env.TPL || '37512'), { headers: { Authorization: 'Bearer ' + t } });
  const d = (await g.json()).data;
  const goods = JSON.parse(JSON.stringify(d.gridAttrs.GOODS));
  goods[1].UOM = process.env.UOM2 || '1';
  if (process.env.GOODS2) goods[1].GOODS_ID = process.env.GOODS2;
  const body = { docHeaderId: d.docHeaderId, direction: d.direction, docTypeCode: d.docTypeCode, method: d.method, processKey: d.processKey,
    planYear: d.planYear, docNo: d.docNo, attrs: { ...d.attrs, NH_GOODS_UOM_COUNT: '2', ...(process.env.PROBE_TOTAL ? { TOTAL_QTY: process.env.PROBE_TOTAL } : {}) }, gridAttrs: { ...d.gridAttrs, GOODS: goods },
    signatures: d.signatures, crossRefs: d.crossRefs };
  fs.writeFileSync(out.replace(/\.pdf$/, '.body-goods.json'), JSON.stringify(goods, null, 2));
  for (let i = 0; i < 3; i++) {
    const r = await fetch(BASE + P + '/render-preview', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const buf = Buffer.from(await r.arrayBuffer());
    console.log('render-preview HTTP ' + r.status + ' ' + (r.headers.get('content-type') || '') + ' ' + buf.length + ' byte; ' + (r.headers.get('content-disposition') || ''));
    if (r.status === 503) { await new Promise((s) => setTimeout(s, 20000)); continue; }
    fs.writeFileSync(out, buf);
    process.exit(r.status < 300 ? 0 : 1);
  }
  process.exit(1);
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
