#!/usr/bin/env node
/* T-416: tạo ĐÚNG 1 BBGN thử (Dự thảo) ≥ 2 ĐVT trên DEV.
 * Khung = BBGN mẫu TPL (cùng METHOD); đầu phiếu lấy theo PNK nguồn SRC (lô + HĐ chưa có BBGN còn hiệu lực);
 * lưới GOODS nạp từ POST /grid-rows (chỉ nhận dòng nguồn); dòng 2 đổi UOM (khoá dòng = tên hàng × đơn giá, không gồm UOM).
 * Mặc định dry-run. Chạy thật: ALLOW_WRITE=1. Ghi id vào tao-moi.tsv. */
'use strict';
const fs = require('fs');
const path = require('path');
const { call } = require('../../../tools/dev-sql-runner/dev-api.js');
const P = '/config-engine/api/business-minutes';
const get = async (id) => { const r = await call('GET', P + '/' + id); if (r.status !== 200) throw new Error('GET ' + id + ' HTTP ' + r.status); return JSON.parse(r.text).data; };

(async () => {
  const tpl = await get(process.env.TPL || '36637');
  const src = await get(process.env.SRC || '37578');
  const s = src.attrs;
  const attrs = { ...tpl.attrs };
  delete attrs.DOC_NO;
  for (const k of ['DECISION_NO', 'CONTRACT_NO', 'CONTRACT_SIGN_DATE', 'SUPPLIER_NAME', 'STOREHOUSE_ID', 'COMPARTMENT_ID', 'LOT_ID',
    'WAREHOUSE_ID', 'ORG_UNIT_ID', 'GOODS_CATEGORY_CODE', 'PLAN_YEAR', 'DELIVERER_ORG']) if (s[k] !== undefined) attrs[k] = s[k];
  attrs.SOURCE_CONTRACT_NO = s.CONTRACT_NO;
  attrs.DOC_DATE = process.env.DOCDATE || '2026-12-17';
  const gr = await call('POST', P + '/grid-rows', { code: 'BBGN', gridKey: 'GOODS', params: attrs });
  const rows = (JSON.parse(gr.text).data) || [];
  console.log('grid-rows HTTP ' + gr.status + ' ' + rows.length + ' dòng: ' + JSON.stringify(rows));
  if (rows.length < 2) throw new Error('nguồn < 2 dòng');
  const goods = rows.map((r) => ({ ...r, AMOUNT: String(Number(r.ACTUAL_QTY) * Number(r.UNIT_PRICE)) }));
  const uom2 = process.env.UOM2 || (goods[0].UOM === '1' ? '5' : '1');
  goods[1] = { ...goods[1], UOM: uom2 };
  attrs.NH_GOODS_UOM_COUNT = String(new Set(goods.map((g) => g.UOM)).size);
  const body = { direction: 'IMPORT', docTypeCode: 'BBGN', method: src.method || tpl.method, processKey: src.processKey || tpl.processKey,
    planYear: tpl.planYear, attrs, gridAttrs: { ...JSON.parse(JSON.stringify(tpl.gridAttrs)), GOODS: goods }, crossRefs: [] };
  if (process.env.ALLOW_WRITE !== '1') { console.log('DRY-RUN method=' + body.method + ' pk=' + body.processKey + ' GOODS=' + JSON.stringify(goods)); return; }
  const r = await call('POST', P + '/create', body);
  console.log('POST /create HTTP ' + r.status + ' ' + r.text.slice(0, 600));
  if (r.status === 200) {
    const dd = JSON.parse(r.text).data || {};
    if (dd.docHeaderId) fs.appendFileSync(path.join(__dirname, 'tao-moi.tsv'),
      ['DOC_HEADER', dd.docHeaderId, dd.docNo, 'BBGN', 'admin_dtnn', new Date().toISOString(),
        'T-416 BBGN thử ≥2 ĐVT (khung ' + (process.env.TPL || '36637') + ', nguồn PNK ' + (process.env.SRC || '37578') + ', lô ' + attrs.LOT_ID + ')'].join('\t') + '\n');
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
