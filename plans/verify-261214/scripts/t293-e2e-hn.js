'use strict';
/* T-293 (V83-R03a) E2E local qua API — QĐ 910/QĐ-CC-HN (CC-HN, chưa có BCDX nên tạo mới không bị DocStocktakeReportGuard chặn).
 * Đăng nhập DEV (DTNN_ADMIN) lấy token, gọi BE LOCAL :8104. Chỉ gọi POST /business-minutes/create; nếu có BB nào được tạo
 * (docHeaderId) thì phase CLEAN xoá đúng id đó (DELETE /delete/{id}). KHÔNG đụng BB của người khác. KHÔNG ghi token/mật khẩu.
 * Dùng: node t293-e2e-hn.js RUN | CLEAN.   Ra ../T-293/e2e-hn-<ca>.json + e2e-hn-state.json */
const fs = require('fs');
const path = require('path');
const { open } = require('./common.js');

const LOCAL = 'http://localhost:8104/api';
const OUT = path.resolve(__dirname, '..', 'T-293');
const STATE = path.join(OUT, 'e2e-hn-state.json');
const QD910 = { no: '910/QĐ-CC-HN', id: 21922 };
// BB 37593 (admin_dtnn, Dự thảo) giữ Lô 1223 (Ngăn 1222, Nhà kho 1221, Điểm kho 9) — DOC_HEADER_WAREHOUSE source=WAREHOUSE_ID.
const NK = '1221', NGAN = '1222', LO = '1223';

function payload(wh, extra) {
  const attrs = Object.assign({
    DECISION_NO: QD910.no, BRANCH_UNIT_ID: '6', NH_SELECTED_SITE: '9', STOREHOUSE_ID: NK,
    NH_TEAM_LEADER_COUNT: '1', NH_TEAM_SECRETARY_COUNT: '1', GOODS_CATEGORY_CODE: 'LT', STOCKTAKE_KIND: 'DinhKy',
    NH_SUM_STOCKTAKE_RESULT_BOOK_QTY: '0', NH_SUM_STOCKTAKE_RESULT_ACTUAL_QTY: '10', NH_SUM_STOCKTAKE_RESULT_DIFFERENCE_QTY: '0',
    DOC_DATE: '2026-12-14T10:00', WAREHOUSE_ID: wh,
  }, extra || {});
  return {
    direction: 'IMPORT', docTypeCode: 'BBKK', method: 'NHAP_CLKK_DK', warehouseId: Number(wh), approvalStatus: 'DuThao', attrs,
    gridAttrs: {
      STOCKTAKE_RESULT: [{ ACTUAL_QTY: '10', BOOK_QTY: '0', DIFFERENCE_QTY: '0', GOODS_ID: '49', GOODS_NAME: 'Gao te', NH_SOURCE_ROW: '1', STOCKTAKE_ITEM_KEY: '49|0', UNIT_PRICE: '0', UOM: '5' }],
      STOCKTAKE_TEAM: [
        { MEMBER_NAME: 'ab27v1t2_test8_ketoantruong', MEMBER_POSITION: 'Kế toán trưởng (demo)', MEMBER_ROLE: 'Tổ trưởng' },
        { MEMBER_NAME: 'ab27v1t2_test8_thukho', MEMBER_POSITION: 'Thủ kho', MEMBER_ROLE: 'Thư ký' }],
    },
    crossRefs: [{ linkDocHeaderId: QD910.id, linkType: 'DECISION', seqNo: 1 }],
  };
}
const readState = () => (fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {});
const writeState = (s) => fs.writeFileSync(STATE, JSON.stringify(s, null, 2), 'utf8');

(async () => {
  const phase = process.argv[2];
  fs.mkdirSync(OUT, { recursive: true });
  const st = readState();
  const s = await open('DTNN_ADMIN');
  try {
    if (!s.state.token) throw new Error('không bắt được token');
    const call = async (method, p, body) => {
      const r = await fetch(LOCAL + p, { method, headers: { Authorization: 'Bearer ' + s.state.token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) { /* */ }
      return { status: r.status, json, text };
    };
    const run = async (ca, label, expect, body) => {
      const r = await call('POST', '/business-minutes/create', body);
      const j = r.json || {}; const d = j.data || {};
      const msg = j.detail || j.message || null;
      const rec = {
        ca, label, at: new Date().toISOString(), expect,
        request: { method: 'POST', url: LOCAL + '/business-minutes/create', body },
        response: { http: r.status, body: r.json || r.text.slice(0, 2000) },
        traceId: j.traceId || null, docHeaderId: d.docHeaderId || null, docNo: d.docNo || null, message: msg,
      };
      fs.writeFileSync(path.join(OUT, 'e2e-hn-' + ca + '.json'), JSON.stringify(rec, null, 2), 'utf8');
      console.log(ca, 'http=' + r.status, rec.docHeaderId || '', '|', (msg || '').slice(0, 300), '| trace=' + rec.traceId);
      if (rec.docHeaderId) { st[ca] = { docHeaderId: rec.docHeaderId, docNo: rec.docNo }; writeState(st); }
    };
    if (phase === 'RUN') {
      await run('H1-ngan-sau-lo', 'BB Lô 1223 (37593 Dự thảo) có trước → lưu BB NGĂN 1222 (cha của Lô) cùng QĐ 910', '400 warehouseTaken (BBKK/0613/2026/CC-HN)', payload(NGAN, { COMPARTMENT_ID: NGAN }));
      await run('H2-nha-kho-sau-lo', 'BB Lô 1223 có trước → lưu BB NHÀ KHO 1221 (tổ tiên của Lô) cùng QĐ 910', '400 warehouseTaken', payload(NK));
      await run('H4-doi-chung-khong-chong', 'Đối chứng thứ tự kiểm: BB NHÀ KHO 252 (cùng Điểm kho 9, KHÔNG chồng BB nào của QĐ 910) → guard không bắt, tới bước kiểm nguồn', '400 outside the configured source (D22 chưa áp)', payload('252', { STOREHOUSE_ID: '252' }));
      await run('H3-trung-hen', 'Đối chứng: lưu BB đúng Lô 1223 (trùng hẳn) → luật UNIQUE_SCOPED, không phải guard', '400 (UNIQUE_SCOPED)', payload(LO, { COMPARTMENT_ID: NGAN, LOT_ID: LO }));
    }
    if (phase === 'CLEAN') {
      const res = [];
      for (const [k, v] of Object.entries(st)) {
        const r = await call('DELETE', '/business-minutes/delete/' + v.docHeaderId);
        res.push({ ca: k, docHeaderId: v.docHeaderId, docNo: v.docNo, http: r.status });
        if (r.status === 200) delete st[k];
      }
      writeState(st);
      fs.writeFileSync(path.join(OUT, 'e2e-hn-dondep.json'), JSON.stringify({ at: new Date().toISOString(), res }, null, 2), 'utf8');
      console.log(JSON.stringify(res));
    }
  } finally { await s.browser.close(); }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
