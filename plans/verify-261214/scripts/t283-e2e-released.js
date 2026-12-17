'use strict';
/* T-283 (V83-R03a) E2E local: BB Từ chối / Đã hủy KHÔNG giữ chỗ — guard DocStocktakeUniqueGuard + luật UNIQUE_SCOPED 9279.
 * Đăng nhập DEV (DTNN_ADMIN) lấy token, gọi BE LOCAL :8114 (BE_PORT). Chỉ POST /business-minutes/create; BB nào tạo được
 * (docHeaderId) thì phase CLEAN xoá đúng id đó. KHÔNG submit/approve. Không ghi token/mật khẩu.
 * Thứ tự kiểm khi tạo (DocHeaderServiceImpl): luật 9279 → guard → kiểm nguồn. D22 chưa áp DEV nên BB cấp Ngăn/Nhà kho
 * qua được guard sẽ dừng ở "outside the configured source" — đó là dấu guard KHÔNG chặn.
 * Dùng: node t283-e2e-released.js RUN | CLEAN.  Ra ../T-283/e2e-rel-<ca>.json + e2e-rel-state.json */
const fs = require('fs');
const path = require('path');
const { open } = require('./common.js');

const LOCAL = 'http://localhost:' + (process.env.BE_PORT || '8114') + '/api';
const OUT = path.resolve(__dirname, '..', 'T-283');
const STATE = path.join(OUT, 'e2e-rel-state.json');
// Câu guard (businessMinutes.validation.stocktake.warehouseTaken, bản EN do BE trả mặc định). KHÔNG khớp câu luật 9279.
const TAKEN = /already has stocktake record|Each location is allowed only one stocktake/i;

// QĐ 1286: BB 30514 Từ chối ở Lô 90110 (Ngăn 90109, Nhà kho 16) — không BB hoạt động nào chồng.
// QĐ 722 : BB 18714 Đã hủy ở Lô 1000 (Ngăn 999, Nhà kho 998) — không BB hoạt động nào chồng; BCDX 18715 Đã hủy.
// QĐ 910 : BB 37593 Dự thảo ở Lô 1223 (Ngăn 1222) — đối chứng: BB hoạt động thì chặn.
const QD = {
  q1286: { no: '1286/QĐ-CC-HN', id: 30501, nk: '16' },
  q722: { no: '722/QĐ-CC-HN', id: 18689, nk: '998' },
  q910: { no: '910/QĐ-CC-HN', id: 21922, nk: '1221' },
};

function payload(qd, wh, level, ngan, book) {
  const b = book || '1500';
  const lot = level === 'LO';
  const attrs = {
    DECISION_NO: qd.no, BRANCH_UNIT_ID: '6', NH_SELECTED_SITE: '9', STOREHOUSE_ID: qd.nk,
    NH_TEAM_LEADER_COUNT: '1', NH_TEAM_SECRETARY_COUNT: '1', GOODS_CATEGORY_CODE: 'LT', STOCKTAKE_KIND: 'DinhKy',
    NH_SUM_STOCKTAKE_RESULT_BOOK_QTY: b, NH_SUM_STOCKTAKE_RESULT_ACTUAL_QTY: '1500', NH_SUM_STOCKTAKE_RESULT_DIFFERENCE_QTY: String(1500 - Number(b)),
    DOC_DATE: '2026-12-14T10:00', WAREHOUSE_ID: wh,
  };
  if (level !== 'NHA_KHO') attrs.COMPARTMENT_ID = ngan;
  if (lot) attrs.LOT_ID = wh;
  return {
    direction: 'IMPORT', docTypeCode: 'BBKK', method: 'NHAP_CLKK_DK', warehouseId: Number(wh), approvalStatus: 'DuThao', attrs,
    gridAttrs: {
      STOCKTAKE_RESULT: [{ ACTUAL_QTY: '1500', BOOK_QTY: b, DIFFERENCE_QTY: String(1500 - Number(b)), GOODS_ID: '16', GOODS_NAME: 'Gạo Tẻ - Hạt ngắn', NH_SOURCE_ROW: '1', STOCKTAKE_ITEM_KEY: '16|25000', UNIT_PRICE: '25000', UOM: '5' }],
      STOCKTAKE_TEAM: [
        { MEMBER_NAME: 'ab27v1t2_test8_ketoantruong', MEMBER_POSITION: 'Kế toán trưởng (demo)', MEMBER_ROLE: 'Tổ trưởng' },
        { MEMBER_NAME: 'ab27v1t2_test8_thukho', MEMBER_POSITION: 'Thủ kho', MEMBER_ROLE: 'Thư ký' }],
    },
    crossRefs: [{ linkDocHeaderId: qd.id, linkType: 'DECISION', seqNo: 1 }],
  };
}

const CASES = [
  ['K0-doi-chung-du-thao-chan', 'Đối chứng: QĐ 910, BB 37593 Dự thảo ở Lô 1223 → lưu BB Ngăn 1222 (cha)', 'CHẶN: 400 warehouseTaken', QD.q910, '1222', 'NGAN', '1222'],
  ['R1-tu-choi-ngan', 'QĐ 1286, BB 30514 Từ chối ở Lô 90110 → lưu BB Ngăn 90109 (cha)', 'KHÔNG chặn: guard bỏ qua, tới kiểm nguồn (D22 chưa áp) — KHÔNG phải warehouseTaken', QD.q1286, '90109', 'NGAN', '90109'],
  ['R2-tu-choi-nha-kho', 'QĐ 1286, BB 30514 Từ chối ở Lô 90110 → lưu BB Nhà kho 16 (tổ tiên)', 'KHÔNG chặn (như R1)', QD.q1286, '16', 'NHA_KHO'],
  ['R3-tu-choi-trung-lo', 'QĐ 1286, BB 30514 Từ chối ở Lô 90110 → lưu BB đúng Lô 90110', 'KHÔNG chặn: 200 Dự thảo (9279 và guard đều bỏ qua BB Từ chối)', QD.q1286, '90110', 'LO', '90109'],
  ['D1-da-huy-ngan', 'QĐ 722, BB 18714 Đã hủy ở Lô 1000 → lưu BB Ngăn 999 (cha)', 'KHÔNG chặn (như R1)', QD.q722, '999', 'NGAN', '999'],
  ['D2-da-huy-nha-kho', 'QĐ 722, BB 18714 Đã hủy ở Lô 1000 → lưu BB Nhà kho 998 (tổ tiên)', 'KHÔNG chặn (như R1)', QD.q722, '998', 'NHA_KHO'],
  ['D3-da-huy-trung-lo', 'QĐ 722, BB 18714 Đã hủy ở Lô 1000 → lưu BB đúng Lô 1000', 'KHÔNG chặn: 200 Dự thảo', QD.q722, '1000', 'LO', '999'],
  ['D3b-da-huy-trung-lo-sổ-0', 'Như D3, số sổ sách 0 (nguồn 12483 không ra tồn Lô 1000 tại 14/12 10:00)', 'KHÔNG chặn: 200 Dự thảo', QD.q722, '1000', 'LO', '999', '0'],
  ['R4-du-thao-chan-ngan', 'QĐ 1286 SAU R3 (BB R3 Dự thảo ở Lô 90110) → lưu BB Ngăn 90109 (cha) — cùng yêu cầu R1', 'CHẶN: 400 warehouseTaken nêu số BB của R3', QD.q1286, '90109', 'NGAN', '90109'],
  ['R5-du-thao-chan-nha-kho', 'QĐ 1286 SAU R3 → lưu BB Nhà kho 16 (tổ tiên) — cùng yêu cầu R2', 'CHẶN: 400 warehouseTaken', QD.q1286, '16', 'NHA_KHO'],
  ['X1-khac-qd-lo', 'QĐ 722 khi QĐ 1286 đang có BB R3 Dự thảo ở Lô 90110 → lưu BB Lô 90110 cùng vị trí, KHÁC QĐ', 'KHÔNG chặn bởi 9279/guard (200, hoặc lỗi khác không phải trùng)', QD.q722, '90110', 'LO', '90109'],
  ['X2-khac-qd-ngan', 'QĐ 722 khi QĐ 1286 có BB R3 Dự thảo ở Lô 90110 → lưu BB Ngăn 90109 (cha), KHÁC QĐ', 'KHÔNG phải warehouseTaken', QD.q722, '90109', 'NGAN', '90109'],
  ['R6-trung-hen-mot-cau', 'QĐ 1286 SAU R3 → lưu lại BB đúng Lô 90110', 'CHẶN MỘT câu của luật 9279 (không phải warehouseTaken, không hai câu)', QD.q1286, '90110', 'LO', '90109'],
];

const readState = () => (fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {});
const writeState = (s) => fs.writeFileSync(STATE, JSON.stringify(s, null, 2), 'utf8');

(async () => {
  const phase = process.argv[2];
  const only = (process.argv[3] || '').split(',').filter(Boolean);
  const st = readState();
  const s = await open('DTNN_ADMIN');
  try {
    if (!s.state.token) throw new Error('không bắt được token');
    const call = async (method, p, body) => {
      const r = await fetch(LOCAL + p, { method, headers: { Authorization: 'Bearer ' + s.state.token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) { /* */ }
      return { status: r.status, json, text };
    };
    if (phase === 'RUN') {
      for (const [ca, label, expect, qd, wh, level, ngan, book] of CASES) {
        if (only.length && !only.includes(ca.split('-')[0])) continue;
        const body = payload(qd, wh, level, ngan, book);
        const r = await call('POST', '/business-minutes/create', body);
        const j = r.json || {}; const d = j.data || {};
        const msg = j.detail || j.message || null;
        const rec = {
          ca, label, at: new Date().toISOString(), expect, warehouseTaken: TAKEN.test(msg || ''),
          request: { method: 'POST', url: LOCAL + '/business-minutes/create', body },
          response: { http: r.status, body: r.json || r.text.slice(0, 2000) },
          traceId: j.traceId || null, docHeaderId: d.docHeaderId || null, docNo: d.docNo || null, message: msg,
        };
        fs.writeFileSync(path.join(OUT, 'e2e-rel-' + ca + '.json'), JSON.stringify(rec, null, 2), 'utf8');
        console.log(ca, 'http=' + r.status, 'taken=' + rec.warehouseTaken, rec.docHeaderId || '', rec.docNo || '', '|', (msg || '').slice(0, 300), '| trace=' + rec.traceId);
        if (rec.docHeaderId) { st[ca] = { docHeaderId: rec.docHeaderId, docNo: rec.docNo }; writeState(st); }
      }
    }
    if (phase === 'UPDATE') {
      // U1: sửa chính BB R3 (Dự thảo, Lô 90110) giữ nguyên vị trí → guard + 9279 phải loại chính nó (200).
      const id = st['R3-tu-choi-trung-lo'] && st['R3-tu-choi-trung-lo'].docHeaderId;
      if (!id) throw new Error('chưa có BB R3');
      const cur = (await call('GET', '/business-minutes/' + id)).json;
      const body = Object.assign(payload(QD.q1286, '90110', 'LO', '90109'), { docHeaderId: id, docNo: cur && cur.data && cur.data.docNo });
      const r = await call('PUT', '/business-minutes/update', body);
      const j = r.json || {}; const d = j.data || {};
      const msg = j.detail || j.message || null;
      const rec = {
        ca: 'U1-sua-chinh-no', label: 'QĐ 1286: SỬA chính BB R3 (Dự thảo) giữ nguyên Lô 90110', expect: '200 (loại chính nó)',
        at: new Date().toISOString(), warehouseTaken: TAKEN.test(msg || ''),
        request: { method: 'PUT', url: LOCAL + '/business-minutes/update', body },
        response: { http: r.status, body: r.json || r.text.slice(0, 2000) }, traceId: j.traceId || null,
        docHeaderId: d.docHeaderId || null, docNo: d.docNo || null, approvalStatus: d.approvalStatus || null, message: msg,
      };
      fs.writeFileSync(path.join(OUT, 'e2e-rel-U1-sua-chinh-no.json'), JSON.stringify(rec, null, 2), 'utf8');
      console.log(rec.ca, 'http=' + r.status, 'taken=' + rec.warehouseTaken, rec.docHeaderId || '', rec.docNo || '', rec.approvalStatus || '', '|', (msg || '').slice(0, 300));
    }
    if (phase === 'CLEAN') {
      const res = [];
      for (const [k, v] of Object.entries(st)) {
        const r = await call('DELETE', '/business-minutes/delete/' + v.docHeaderId);
        res.push({ ca: k, docHeaderId: v.docHeaderId, docNo: v.docNo, http: r.status });
        if (r.status === 200) delete st[k];
      }
      writeState(st);
      fs.writeFileSync(path.join(OUT, 'e2e-rel-dondep.json'), JSON.stringify({ at: new Date().toISOString(), res }, null, 2), 'utf8');
      console.log(JSON.stringify(res));
    }
  } finally { await s.browser.close(); }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
