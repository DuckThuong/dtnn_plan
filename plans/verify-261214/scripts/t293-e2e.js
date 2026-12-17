'use strict';
/* T-293 (V83-R03a) E2E local qua API: đăng nhập DEV lấy token, gọi BE LOCAL :8104 (nhánh hiện tại, có ea6cdb5e7).
 * Chỉ ghi BB kiểm kê DỰ THẢO (POST /create, DELETE /delete/{id} do chính script tạo). KHÔNG submit/approve.
 * Dùng: node t293-e2e.js <KV2|KV3|CLEAN>. Ra ../T-293/e2e-<ca>.json (request/response, KHÔNG token) + e2e-state.json (id BB tạo).
 * Không in/ghi mật khẩu, token. */
const fs = require('fs');
const path = require('path');
const { open } = require('./common.js');

const LOCAL = 'http://localhost:8104/api';
const OUT = path.resolve(__dirname, '..', 'T-293');
const STATE = path.join(OUT, 'e2e-state.json');

// Đơn vị KV2 (luong_chicuc2): QĐ 13/QĐ-CC-KV2 (CLKK_DK, Đã duyệt) đang giữ Lô 91883 (cây Nhà kho I1 100002). Cây Nhà kho I2 (100007) còn trống.
// Đơn vị KV3 (luong_chicuc3): QĐ 22/QĐ-CC-KV3 giữ Lô 91891 (38007 Đã duyệt) + Lô 92272 (38017 Dự thảo); QĐ 04 giữ Lô 91891 (3 Dự thảo).
const UNITS = {
  KV2: {
    acct: 'DEV_ACC_LUONG_CHICUC2', branch: '90070', site: '100001', kind: 'DotXuat', goods: { id: '23', name: 'Muối ăn i-ốt', uom: '11', price: '0', book: '0', act: '1000', diff: '1000' },
    team: [{ MEMBER_NAME: 'luong_cb_cc2', MEMBER_POSITION: 'Cán bộ', MEMBER_ROLE: 'Tổ trưởng' }, { MEMBER_NAME: 'luong_chicuc2', MEMBER_POSITION: 'Chi cục trưởng', MEMBER_ROLE: 'Thư ký' }],
  },
  KV3: {
    acct: 'DEV_ACC_LUONG_CHICUC3', branch: '90055', site: '90056', kind: 'DinhKy', goods: { id: '52', name: 'Muoi Iot', uom: '5', price: '10000', book: '15000', act: '10000', diff: '-5000' },
    team: [{ MEMBER_NAME: 'luong_qlh_cc3', MEMBER_POSITION: 'Trưởng phòng KH&QLHDT (demo)', MEMBER_ROLE: 'Tổ trưởng' }, { MEMBER_NAME: 'thuong_test', MEMBER_POSITION: 'Trưởng điểm kho', MEMBER_ROLE: 'Thư ký' }],
  },
};

/** loc = { nk, ngan?, lo? } — vị trí LƯU vào WAREHOUSE_ID = cấp sâu nhất có giá trị. */
function payload(u, qd, loc) {
  const g = Object.assign({}, u.goods, loc.q || {});
  const attrs = {
    DECISION_NO: qd.no, BRANCH_UNIT_ID: u.branch, NH_SELECTED_SITE: u.site, STOREHOUSE_ID: loc.nk,
    NH_TEAM_LEADER_COUNT: '1', NH_TEAM_SECRETARY_COUNT: '1', GOODS_CATEGORY_CODE: 'MUOI', STOCKTAKE_KIND: u.kind,
    NH_SUM_STOCKTAKE_RESULT_BOOK_QTY: g.book, NH_SUM_STOCKTAKE_RESULT_ACTUAL_QTY: g.act, NH_SUM_STOCKTAKE_RESULT_DIFFERENCE_QTY: g.diff,
    DOC_DATE: '2026-12-14T10:00',
  };
  let wh = loc.nk; // đặt WAREHOUSE_ID = id vị trí cấp sâu nhất
  if (loc.ngan) { attrs.COMPARTMENT_ID = loc.ngan; wh = loc.ngan; }
  if (loc.lo) { attrs.LOT_ID = loc.lo; wh = loc.lo; }
  attrs.WAREHOUSE_ID = wh;
  return {
    direction: 'IMPORT', docTypeCode: 'BBKK', method: 'NHAP_CLKK_DK', warehouseId: Number(wh), approvalStatus: 'DuThao',
    attrs,
    gridAttrs: {
      STOCKTAKE_RESULT: [{ ACTUAL_QTY: g.act, BOOK_QTY: g.book, DIFFERENCE_QTY: g.diff, GOODS_ID: g.id, GOODS_NAME: g.name, NH_SOURCE_ROW: '1', STOCKTAKE_ITEM_KEY: g.id + '|' + g.price, UNIT_PRICE: g.price, UOM: g.uom }],
      STOCKTAKE_TEAM: u.team,
    },
    crossRefs: [{ linkDocHeaderId: qd.id, linkType: 'DECISION', seqNo: 1 }],
  };
}

const readState = () => (fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {});
const writeState = (s) => fs.writeFileSync(STATE, JSON.stringify(s, null, 2), 'utf8');

(async () => {
  const phase = process.argv[2];
  fs.mkdirSync(OUT, { recursive: true });
  const units = phase === 'CLEAN' ? ['KV2', 'KV3'] : [phase === 'PROBE' ? 'KV3' : phase];
  const st = readState();
  for (const un of units) {
    const u = UNITS[un]; if (!u) { console.log('Chọn KV2 | KV3 | CLEAN'); return; }
    const s = await open(u.acct);
    try {
      if (!s.state.token) throw new Error('không bắt được token');
      const call = async (method, p, body) => {
        const r = await fetch(LOCAL + p, {
          method, headers: { Authorization: 'Bearer ' + s.state.token, 'Content-Type': 'application/json' },
          body: body ? JSON.stringify(body) : undefined,
        });
        const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) { /* */ }
        return { status: r.status, json, text };
      };
      const run = async (ca, label, expectHttp, body, keep) => {
        const r = await call('POST', '/business-minutes/create', body);
        const j = r.json || {}; const d = j.data || {};
        const msg = j.detail || j.message || null;
        const rec = {
          ca, label, at: new Date().toISOString(), unit: un, expectHttp,
          request: { method: 'POST', url: LOCAL + '/business-minutes/create', body },
          response: { http: r.status, body: r.json || r.text.slice(0, 2000) },
          traceId: j.traceId || (j.meta && j.meta.traceId) || j.requestId || null,
          docHeaderId: d.docHeaderId || null, docNo: d.docNo || null, approvalStatus: d.approvalStatus || null,
          message: msg, pass: r.status === expectHttp,
        };
        if (typeof msg === 'string') rec.soCauWarehouseTaken = (msg.match(/đã có biên bản kiểm kê/g) || []).length;
        fs.writeFileSync(path.join(OUT, 'e2e-' + ca + '.json'), JSON.stringify(rec, null, 2), 'utf8');
        console.log(ca, 'http=' + r.status, 'exp=' + expectHttp, rec.pass ? 'OK' : 'LỆCH', rec.docHeaderId || '', rec.docNo || '', rec.approvalStatus || '', '|', (msg || '').slice(0, 260), '| trace=' + rec.traceId);
        if (rec.docHeaderId) { st[ca] = { docHeaderId: rec.docHeaderId, unit: un, docNo: rec.docNo }; writeState(st); }
        return rec;
      };
      if (phase === 'KV2') {
        const QD13 = { no: '13/QĐ-CC-KV2', id: 37980 };
        const I2 = { nk: '100007' };
        const k = await run('A0-kv2-nha-kho-I2', 'QĐ13 (đang giữ cây Nhà kho I1) tạo BB NHÀ KHO I2 100007 (cây trống) → lưu được, Dự thảo', 200, payload(u, QD13, I2));
        if (k.docHeaderId) {
          await run('A1-kv2-nha-kho-roi-lo', 'Case 1: QĐ13 có BB Nhà kho I2 Dự thảo → lưu BB LÔ 92271 (con) → 400, một câu warehouseTaken', 400, payload(u, QD13, { nk: '100007', ngan: '100008', lo: '92271' }));
          await run('A2-kv2-nha-kho-roi-ngan', 'Case 1: có BB Nhà kho I2 Dự thảo → lưu BB NGĂN 100008 → 400', 400, payload(u, QD13, { nk: '100007', ngan: '100008' }));
          await run('A3-kv2-nha-kho-roi-ngan-trong', 'Case 1: có BB Nhà kho I2 Dự thảo → lưu BB NGĂN 100009 (ngăn trống, không lô) → 400', 400, payload(u, QD13, { nk: '100007', ngan: '100009' }));
        }
        await run('A4-kv2-doi-chung-khong-chong', 'Đối chứng: QĐ13 tạo BB NGĂN I1/2 100004 (cùng Nhà kho I1 với Lô 91883 nhưng KHÔNG chồng) → lưu được', 200, payload(u, QD13, { nk: '100002', ngan: '100004' }));
        await run('R1-kv2-lo-truoc-roi-nha-kho', 'Case 2: QĐ13 có BB Lô 91883 (37981 Đã duyệt) → lưu BB NHÀ KHO I1 100002 → 400', 400, payload(u, QD13, { nk: '100002' }));
        await run('R2-kv2-lo-truoc-roi-ngan', 'Case 2: QĐ13 có BB Lô 91883 → lưu BB NGĂN 100003 (cha của lô) → 400', 400, payload(u, QD13, { nk: '100002', ngan: '100003' }));
      }
      if (phase === 'PROBE') {
        const cands = [{ no: '394/QĐ-CDTNN', id: 38004 }, { no: '392/QĐ-CDTNN', id: 37979 }, { no: 'TEST-CLKK-MUOI-02/QĐ-BTC', id: 37990 }, { no: 'TEST-CLKK-MUOI-01/QĐ-BTC', id: 37978 }, { no: '13/QĐ-CC-KV2', id: 37980 }];
        for (const q of cands) {
          const rr = await run('P-' + q.id, 'dò QĐ ' + q.no, 200, payload(u, q, { nk: '91889' }));
          if (rr.docHeaderId) break;
        }
      }      if (phase === 'KV3') {
        const QD22 = { no: '22/QĐ-CC-KV3', id: 38006 };
        const QD04 = { no: '04/QĐ-CC-KV3', id: 37367 };
        await run('R3-kv3-lo-truoc-roi-nha-kho', 'Case 2: QĐ04 có 3 BB Lô 91891 Dự thảo (38051/38052/38059) → lưu BB NHÀ KHO 91889 → 400', 400, payload(u, QD04, { nk: '91889' }));
        await run('R4-kv3-lo-truoc-roi-ngan', 'Case 2: QĐ04 có BB Lô 91891 Dự thảo → lưu BB NGĂN 91890 (cha của lô) → 400', 400, payload(u, QD04, { nk: '91889', ngan: '91890' }));
        await run('X1-kv3-khac-QD', 'Case 4: QĐ04 tạo BB LÔ 92272 trong khi QĐ22 đang giữ chính Lô 92272 (38017 Dự thảo) → khác QĐ, không chặn', 200, payload(u, QD04, { nk: '91889', ngan: '91890', lo: '92272', q: { book: '0', diff: '10000' } }));
      }
      if (phase === 'CLEAN') {
        const res = [];
        for (const [k, v] of Object.entries(st)) {
          if (!v || v.unit !== un) continue;
          const r = await call('DELETE', '/business-minutes/delete/' + v.docHeaderId);
          res.push({ ca: k, docHeaderId: v.docHeaderId, docNo: v.docNo, http: r.status, msg: r.json && (r.json.message || r.json.detail) });
          if (r.status === 200) delete st[k];
        }
        writeState(st);
        fs.writeFileSync(path.join(OUT, 'e2e-dondep-' + un + '.json'), JSON.stringify({ at: new Date().toISOString(), res }, null, 2), 'utf8');
        console.log(un, JSON.stringify(res));
      }
    } finally {
      await s.browser.close();
    }
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
