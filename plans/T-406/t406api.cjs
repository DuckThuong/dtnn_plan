const fs = require('node:fs');
const P = '/config-engine/api/business-minutes';
module.exports = async ({ api, log }) => {
  const d = ((await api('GET', P + '/' + (process.env.TPL||'37593'))).body || {}).data;
  const U = (n, pos, role) => ({ MEMBER_NAME: 'ab27v1t2_test8_' + n, MEMBER_POSITION: pos, MEMBER_ROLE: role });
  const kt = 'ketoantruong', tk = 'thukho', tk2 = 'thukho2';
  const C = {
    V1: ['chỉ Thư ký', [U(tk, 'Thủ kho', 'Thư ký')], 0, 1],
    V2: ['2 Tổ trưởng + 1 Thư ký', [U(kt, 'Kế toán trưởng (demo)', 'Tổ trưởng'), U(tk2, 'Thủ kho', 'Tổ trưởng'), U(tk, 'Thủ kho', 'Thư ký')], 2, 1],
    V3: ['chỉ Tổ trưởng', [U(kt, 'Kế toán trưởng (demo)', 'Tổ trưởng')], 1, 0],
    V4: ['1 Tổ trưởng + 2 Thư ký', [U(kt, 'Kế toán trưởng (demo)', 'Tổ trưởng'), U(tk, 'Thủ kho', 'Thư ký'), U(tk2, 'Thủ kho', 'Thư ký')], 1, 2],
    V5: ['lưới Tổ kiểm kê trống', [], 0, 0],
    OK: ['đủ vai 1 TT + 1 TK', [U(kt, 'Kế toán trưởng (demo)', 'Tổ trưởng'), U(tk, 'Thủ kho', 'Thư ký')], 1, 1],
  };
  for (const k of (process.env.CASES || 'V1,V2,V3,V4,V5,OK').split(',')) {
    const [label, team, lc, sc] = C[k];
    const attrs = { ...d.attrs, NH_TEAM_LEADER_COUNT: String(lc), NH_TEAM_SECRETARY_COUNT: String(sc) }; delete attrs.DOC_NO; if (process.env.LOT) {
      if (process.env.DOCDATE) attrs.DOC_DATE = process.env.DOCDATE;
      attrs.STOREHOUSE_ID = process.env.STORE; attrs.COMPARTMENT_ID = process.env.CMP; attrs.LOT_ID = process.env.LOT; attrs.WAREHOUSE_ID = process.env.LOT;
      // Lấy dòng kết quả theo ĐÚNG tồn của lô qua grid-rows (không gán cứng Tên hàng)
      const gr = await api('POST', P + '/grid-rows', { code: 'BBKK', gridKey: 'STOCKTAKE_RESULT', params: { DOC_DATE: attrs.DOC_DATE, DECISION_NO: attrs.DECISION_NO, STOREHOUSE_ID: process.env.STORE, COMPARTMENT_ID: process.env.CMP, LOT_ID: process.env.LOT, WAREHOUSE_ID: process.env.LOT, CATEGORY_CODES: process.env.CATCODE || '01' } });
      const rows = (gr.body && gr.body.data) || [];
      log('GRID-ROWS lô', process.env.LOT, 'HTTP', gr.status, 'số dòng', rows.length, JSON.stringify(rows).slice(0, 400));
      if (!rows.length) { log(k, 'BỎ QUA: lô không có tồn theo grid-rows'); continue; }
      d.gridAttrs.STOCKTAKE_RESULT = rows.map((r) => ({ ...r, BOOK_QTY: undefined, DIFFERENCE_QTY: undefined, ACTUAL_QTY: String(r.ACTUAL_QTY), UNIT_PRICE: String(r.UNIT_PRICE), ROW_LOT_ID: String(process.env.LOT) }));
      const tot = rows.reduce((a, r) => a + Number(r.ACTUAL_QTY), 0); attrs.NH_SUM_STOCKTAKE_RESULT_ACTUAL_QTY = String(tot); attrs.NH_SUM_STOCKTAKE_RESULT_BOOK_QTY = String(tot);
    }
    const body = { direction: 'IMPORT', docTypeCode: 'BBKK', method: d.method, processKey: d.processKey, planYear: d.planYear, attrs,
      gridAttrs: { ...JSON.parse(JSON.stringify(d.gridAttrs)), STOCKTAKE_TEAM: team }, crossRefs: [] };
    const r = await api('POST', P + '/create', body); const b = r.body || {}; const dd = b.data || {};
    log(k, label, '=> HTTP', r.status, r.status === 200 ? 'TẠO id=' + dd.docHeaderId + ' no=' + dd.docNo : JSON.stringify(b).slice(0, 350));
    if (r.status === 200 && dd.docHeaderId) fs.appendFileSync(__dirname + '/tao-moi.tsv', ['DOC_HEADER', dd.docHeaderId, dd.docNo, 'BBKK', 'admin_dtnn', new Date().toISOString(), 'B4 ' + k + ' ' + label].join('\t') + '\n');
  }
};







