'use strict';
/* T-285 (V83-R03) E2E local: BBKK cấp NHÀ KHO (91889 Nhà kho Vũ Thư, QĐ 04/QĐ-CC-KV3 id 37367) — cột Ngăn/Lô theo dòng.
 * Đăng nhập DEV bằng DEV_ACC_LUONG_CHICUC3 lấy token, gọi BE LOCAL :8114. Chỉ grid-rows/field-options (đọc) + POST create (Dự thảo).
 * BB nào tạo được thì ghi ../T-285/e2e-state.json; CLEAN xoá đúng id đó. KHÔNG submit/approve. Không ghi token/mật khẩu.
 * Dùng: node t285-e2e.js LOAD | OPTS | CREATE | OVERLAP | CLEAN */
const fs = require('fs');
const path = require('path');
const { env } = require('./common.js');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FE = 'http://localhost:4400';

const TOKEN_URL = 'http://10.15.24.36:7080/realms/dtnn/protocol/openid-connect/token';

/** Token bằng password grant client admin-cli (LEAD 15/12 12:00 — web DEV hỏng đăng nhập). Không in/ghi token. */
async function open(prefix) {
  const body = new URLSearchParams({ grant_type: 'password', client_id: 'admin-cli', username: env(prefix + '_USER'), password: env(prefix + '_PASSWORD') });
  const r = await fetch(TOKEN_URL, { method: 'POST', body });
  if (!r.ok) throw new Error('lấy token lỗi HTTP ' + r.status);
  return { browser: { close: async () => {} }, state: { token: (await r.json()).access_token } };
}

const LOCAL = 'http://localhost:' + (process.env.BE_PORT || '8114') + '/api';
const OUT = path.resolve(__dirname, '..', 'T-285');
const STATE = path.join(OUT, 'e2e-state.json');
const DOC_DATE = '2026-12-15T09:00';
const QD = { no: '04/QĐ-CC-KV3', id: 37367, branch: '90055', site: '90056', nk: '91889', ngan: '91890' };
const TAG = 'E2E-261215-r03';

const readState = () => (fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {});
const writeState = (s) => fs.writeFileSync(STATE, JSON.stringify(s, null, 2), 'utf8');
const save = (ca, rec) => fs.writeFileSync(path.join(OUT, 'e2e-' + ca + '.json'), JSON.stringify(rec, null, 2), 'utf8');
const num = (v) => Number(v || 0);
const strip = (r) => { const o = {}; for (const [k, v] of Object.entries(r)) if (v !== null && v !== undefined) o[k] = String(v); return o; };

function payload(loc, rows) {
  const s = (k) => String(rows.reduce((a, r) => a + num(r[k]), 0));
  const attrs = {
    DECISION_NO: QD.no, BRANCH_UNIT_ID: QD.branch, NH_SELECTED_SITE: QD.site, STOREHOUSE_ID: QD.nk,
    NH_TEAM_LEADER_COUNT: '1', NH_TEAM_SECRETARY_COUNT: '1', GOODS_CATEGORY_CODE: 'MUOI', STOCKTAKE_KIND: 'DinhKy',
    NH_SUM_STOCKTAKE_RESULT_BOOK_QTY: s('BOOK_QTY'), NH_SUM_STOCKTAKE_RESULT_ACTUAL_QTY: s('ACTUAL_QTY'),
    NH_SUM_STOCKTAKE_RESULT_DIFFERENCE_QTY: s('DIFFERENCE_QTY'), DOC_DATE, WAREHOUSE_ID: loc.id, WAREHOUSE_ADDRESS: TAG,
  };
  if (loc.ngan) attrs.COMPARTMENT_ID = loc.ngan;
  if (loc.lot) attrs.LOT_ID = loc.lot;
  return {
    direction: 'IMPORT', docTypeCode: 'BBKK', method: 'NHAP_CLKK_DK', warehouseId: Number(loc.id), approvalStatus: 'DuThao', attrs,
    gridAttrs: {
      STOCKTAKE_RESULT: rows,
      STOCKTAKE_TEAM: [
        { MEMBER_NAME: 'luong_chicuc3', MEMBER_POSITION: 'Chi cục trưởng (E2E)', MEMBER_ROLE: 'Tổ trưởng' },
        { MEMBER_NAME: 'luong_qlh_cc3', MEMBER_POSITION: 'Quản lý hàng (E2E)', MEMBER_ROLE: 'Thư ký' }],
    },
    crossRefs: [{ linkDocHeaderId: QD.id, linkType: 'DECISION', seqNo: 1 }],
  };
}

(async () => {
  const phase = process.argv[2];
  const st = readState();
  const s = await open(process.env.T285_ACC || 'DEV_ACC_LUONG_QLH_CC3');
  try {
    if (!s.state.token) throw new Error('không bắt được token');
    const call = async (method, p, body) => {
      const r = await fetch(LOCAL + p, { method, headers: { Authorization: 'Bearer ' + s.state.token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) { /* */ }
      return { status: r.status, json, text };
    };
    const gridRows = async (ca, params) => {
      const body = { code: 'BBKK', gridKey: 'STOCKTAKE_RESULT', params: Object.assign({ DOC_DATE }, params) };
      const r = await call('POST', '/business-minutes/grid-rows', body);
      const rows = (r.json && r.json.data) || [];
      save(ca, { ca, at: new Date().toISOString(), request: { method: 'POST', url: LOCAL + '/business-minutes/grid-rows', body }, response: { http: r.status, rowCount: rows.length, body: r.json || r.text.slice(0, 2000) } });
      console.log(ca, 'http=' + r.status, 'rows=' + rows.length, rows.length ? '' : (r.text || '').slice(0, 300));
      for (const x of rows) console.log('   ', x.ROW_LOT_ID, '|', x.ROW_LOT_NAME, '|', x.STOCKTAKE_ITEM_KEY, '|', x.GOODS_NAME, '| sổ', x.BOOK_QTY, '| src', x.NH_SOURCE_ROW);
      return rows;
    };
    const opts = async (ca, fieldKey, params) => {
      const qs = new URLSearchParams({ code: 'BBKK', fieldKey, gridKey: 'STOCKTAKE_RESULT' });
      for (const [k, v] of Object.entries(Object.assign({ DOC_DATE, GOODS_CATEGORY_CODE: 'MUOI' }, params))) qs.append('p.' + k, v);
      const r = await call('GET', '/business-minutes/field-options?' + qs.toString());
      const d = (r.json && r.json.data) || r.json;
      const arr = Array.isArray(d) ? d : (d && (d.options || d.content)) || [];
      save(ca, { ca, at: new Date().toISOString(), request: { method: 'GET', url: LOCAL + '/business-minutes/field-options?' + qs.toString() }, response: { http: r.status, n: arr.length, body: r.json || r.text.slice(0, 2000) } });
      console.log(ca, 'http=' + r.status, 'n=' + arr.length, JSON.stringify(arr.slice(0, 6)).slice(0, 700));
      return arr;
    };
    const create = async (ca, label, expect, body) => {
      const r = await call('POST', '/business-minutes/create', body);
      const j = r.json || {}; const d = j.data || {};
      const msg = j.detail || j.message || null;
      const rec = { ca, label, expect, at: new Date().toISOString(), request: { method: 'POST', url: LOCAL + '/business-minutes/create', body },
        response: { http: r.status, body: r.json || r.text.slice(0, 2000) }, traceId: j.traceId || null, docHeaderId: d.docHeaderId || null, docNo: d.docNo || null, message: msg };
      save(ca, rec);
      console.log(ca, 'http=' + r.status, rec.docHeaderId || '', rec.docNo || '', '|', (msg || '').slice(0, 300), '| trace=' + rec.traceId);
      if (rec.docHeaderId) { st[ca] = { docHeaderId: rec.docHeaderId, docNo: rec.docNo }; writeState(st); }
      return rec;
    };
    const nk = { STOREHOUSE_ID: QD.nk, WAREHOUSE_ID: QD.nk };

    if (phase === 'LOAD') {
      await gridRows('ac1-nap-nha-kho-91889', nk);
      await gridRows('ac1-nap-nha-kho-91889-muoi', Object.assign({ GOODS_CATEGORY_CODE: 'MUOI', MENU_CODE: 'NHAP_HANG_QT' }, nk));
    }
    if (phase === 'OPTS') {
      await opts('opt-rowlot-nha-kho-91889', 'ROW_LOT_ID', nk);
      await opts('opt-item-lo-91891-co-hang', 'STOCKTAKE_ITEM_KEY', Object.assign({ ROW_LOT_ID: '91891' }, nk));
      await opts('opt-item-lo-92272-co-hang', 'STOCKTAKE_ITEM_KEY', Object.assign({ ROW_LOT_ID: '92272' }, nk));
      await opts('opt-item-lo-92274-trong', 'STOCKTAKE_ITEM_KEY', Object.assign({ ROW_LOT_ID: '92274' }, nk));
      await opts('opt-item-chua-chon-lo', 'STOCKTAKE_ITEM_KEY', nk);
    }
    if (phase === 'CREATE') {
      const src = (await gridRows('create-nap-91889', nk)).map(strip);
      if (!src.length) throw new Error('Nhà kho 91889 không nạp được dòng nào');
      await create('ac1-bb-nha-kho', 'BB cấp Nhà kho 91889, dòng nạp theo ngăn/lô (chưa có hàng thừa — thêm trên UI)', 'LƯU ĐƯỢC 200 Dự thảo',
        payload({ id: QD.nk }, src.map((r) => Object.assign({}, r, { ACTUAL_QTY: r.BOOK_QTY, DIFFERENCE_QTY: '0' }))));
    }
    if (phase === 'OVERLAP') {
      const loc = { id: '92272', ngan: QD.ngan, lot: '92272' };
      const src = (await gridRows('overlap-nap-lo-92272', { STOREHOUSE_ID: QD.nk, COMPARTMENT_ID: QD.ngan, LOT_ID: '92272', WAREHOUSE_ID: '92272' })).map(strip);
      await create('t283-chan-lo-con', 'BB Nhà kho 91889 (Dự thảo) có trước ⇒ tạo BB Lô con 92272 cùng QĐ 04', 'CHẶN "Vị trí này…"',
        payload(loc, src.map((r) => Object.assign({}, r, { ACTUAL_QTY: r.BOOK_QTY, DIFFERENCE_QTY: '0' }))));
    }
    if (phase === 'CLEAN') {
      const res = [];
      for (const [k, v] of Object.entries(st)) {
        const r = await call('DELETE', '/business-minutes/delete/' + v.docHeaderId);
        res.push({ ca: k, docHeaderId: v.docHeaderId, docNo: v.docNo, http: r.status });
        if (r.status === 200) delete st[k];
      }
      writeState(st);
      save('dondep', { at: new Date().toISOString(), res });
      console.log(JSON.stringify(res));
    }
  } finally { await s.browser.close(); }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });

