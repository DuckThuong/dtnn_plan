#!/usr/bin/env node
/* T-416: tạo ĐÚNG 1 BBGN thử (Dự thảo) có 2 ĐVT trên DEV, lấy phiếu 37512 làm mẫu.
 * Dòng 1 giữ nguyên (Muối ăn, UOM 5); dòng 2 đổi sang hàng có sẵn GOODS_ID 1504 (UOM 1).
 * Mặc định chỉ in body (dry-run). Chạy thật: ALLOW_WRITE=1. Ghi id vào tao-moi.tsv. */
'use strict';
const fs = require('fs');
const path = require('path');
const { call } = require('../../../tools/dev-sql-runner/dev-api.js');
const P = '/config-engine/api/business-minutes';

(async () => {
  const g = await call('GET', P + '/' + (process.env.TPL || '37512'));
  if (g.status !== 200) throw new Error('GET mẫu HTTP ' + g.status);
  const d = JSON.parse(g.text).data;
  const attrs = { ...d.attrs };
  delete attrs.DOC_NO;
  const goods = JSON.parse(JSON.stringify(d.gridAttrs.GOODS));
  if (goods.length === 1 && process.env.SPLIT) {
    // Nguồn chỉ có 1 dòng (khoá tên hàng × đơn giá): tách thành 2 dòng cùng khoá, SL = SPLIT + phần còn lại.
    const r = goods[0]; const q1 = Number(process.env.SPLIT); const q2 = Number(r.ACTUAL_QTY) - q1; const p = Number(r.UNIT_PRICE);
    goods[0] = { ...r, ACTUAL_QTY: String(q1), AMOUNT: String(q1 * p) };
    goods.push({ ...r, ACTUAL_QTY: String(q2), AMOUNT: String(q2 * p) });
  }
  if (goods.length < 2) throw new Error('mẫu chỉ có ' + goods.length + ' dòng hàng');
  goods[1] = { ...goods[1], GOODS_ID: process.env.GOODS2 || goods[1].GOODS_ID, UOM: process.env.UOM2 || '1' };
  attrs.NH_GOODS_UOM_COUNT = '2';
  const body = {
    direction: d.direction || 'IMPORT', docTypeCode: 'BBGN', method: d.method, processKey: d.processKey, planYear: d.planYear,
    attrs, gridAttrs: { ...JSON.parse(JSON.stringify(d.gridAttrs)), GOODS: goods }, crossRefs: [],
  };
  if (process.env.ALLOW_WRITE !== '1') { console.log('DRY-RUN GOODS=' + JSON.stringify(goods) + ' crossRefs=' + JSON.stringify(body.crossRefs)); return; }
  const r = await call('POST', P + '/create', body);
  console.log('POST /create HTTP ' + r.status + ' ' + r.text.slice(0, 600));
  if (r.status === 200) {
    const dd = JSON.parse(r.text).data || {};
    if (dd.docHeaderId) fs.appendFileSync(path.join(__dirname, 'tao-moi.tsv'),
      ['DOC_HEADER', dd.docHeaderId, dd.docNo, 'BBGN', 'admin_dtnn', new Date().toISOString(), 'T-416 BBGN thử 2 ĐVT (mẫu 37512, dòng 2 GOODS ' + goods[1].GOODS_ID + ' UOM ' + goods[1].UOM + ')'].join('\t') + '\n');
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
