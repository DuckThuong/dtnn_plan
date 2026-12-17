'use strict';
/* T-284 (V83-R03) E2E local: cột Ngăn/Lô theo từng dòng BBKK (ROW_LOT_ID/ROW_LOT_NAME) + guard DocStocktakeRowLotGuard.
 * Đăng nhập DEV (DTNN_ADMIN) lấy token, gọi BE LOCAL :8114. Chỉ grid-rows (đọc) + POST /business-minutes/create (Dự thảo);
 * BB nào tạo được thì CLEAN xoá đúng id đó. KHÔNG submit/approve. Không ghi token/mật khẩu.
 * DEV chưa áp D22 (12475 chỉ cho chọn LOT) ⇒ BB lưu được ở cấp Lô; nạp lưới cấp Nhà kho/Ngăn kiểm qua grid-rows.
 * Dùng: node t284-e2e.js LOAD | RUN | CLEAN. Ra ../T-284/e2e-<ca>.json + e2e-state.json */
const fs = require('fs');
const path = require('path');
const { open } = require('./common.js');

const LOCAL = 'http://localhost:' + (process.env.BE_PORT || '8114') + '/api';
const OUT = path.resolve(__dirname, '..', 'T-284');
const STATE = path.join(OUT, 'e2e-state.json');
const DOC_DATE = '2026-12-15T09:00';
const QD722 = { no: '722/QĐ-CC-HN', id: 18689, nk: '998' };

const readState = () => (fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {});
const writeState = (s) => fs.writeFileSync(STATE, JSON.stringify(s, null, 2), 'utf8');
const save = (ca, rec) => fs.writeFileSync(path.join(OUT, 'e2e-' + ca + '.json'), JSON.stringify(rec, null, 2), 'utf8');
const num = (v) => Number(v || 0);

function payload(lot, ngan, rows) {
  const s = (k) => String(rows.reduce((a, r) => a + num(r[k]), 0));
  return {
    direction: 'IMPORT', docTypeCode: 'BBKK', method: 'NHAP_CLKK_DK', warehouseId: Number(lot), approvalStatus: 'DuThao',
    attrs: {
      DECISION_NO: QD722.no, BRANCH_UNIT_ID: '6', NH_SELECTED_SITE: '9', STOREHOUSE_ID: QD722.nk, COMPARTMENT_ID: ngan, LOT_ID: lot,
      NH_TEAM_LEADER_COUNT: '1', NH_TEAM_SECRETARY_COUNT: '1', GOODS_CATEGORY_CODE: 'LT', STOCKTAKE_KIND: 'DinhKy',
      NH_SUM_STOCKTAKE_RESULT_BOOK_QTY: s('BOOK_QTY'), NH_SUM_STOCKTAKE_RESULT_ACTUAL_QTY: s('ACTUAL_QTY'),
      NH_SUM_STOCKTAKE_RESULT_DIFFERENCE_QTY: s('DIFFERENCE_QTY'), DOC_DATE, WAREHOUSE_ID: lot,
    },
    gridAttrs: {
      STOCKTAKE_RESULT: rows,
      STOCKTAKE_TEAM: [
        { MEMBER_NAME: 'ab27v1t2_test8_ketoantruong', MEMBER_POSITION: 'Kế toán trưởng (demo)', MEMBER_ROLE: 'Tổ trưởng' },
        { MEMBER_NAME: 'ab27v1t2_test8_thukho', MEMBER_POSITION: 'Thủ kho', MEMBER_ROLE: 'Thư ký' }],
    },
    crossRefs: [{ linkDocHeaderId: QD722.id, linkType: 'DECISION', seqNo: 1 }],
  };
}

// Dòng hàng thừa thêm tay (NH_SOURCE_ROW='0'): sổ 0, thực tế qty.
function extra(goodsId, goodsName, uom, price, lotId, lotName, qty) {
  const r = { NH_SOURCE_ROW: '0', STOCKTAKE_ITEM_KEY: goodsId + '|0', GOODS_ID: String(goodsId), GOODS_NAME: goodsName, UOM: String(uom),
    UNIT_PRICE: String(price), BOOK_QTY: '0', ACTUAL_QTY: String(qty), DIFFERENCE_QTY: String(qty) };
  if (lotId) { r.ROW_LOT_ID = String(lotId); r.ROW_LOT_NAME = lotName; }
  return r;
}
const strip = (r) => { const o = {}; for (const [k, v] of Object.entries(r)) if (v !== null && v !== undefined) o[k] = String(v); return o; };

(async () => {
  const phase = process.argv[2];
  const st = readState();
  const s = await open('DTNN_ADMIN');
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
      console.log(ca, 'http=' + r.status, 'rows=' + rows.length);
      for (const x of rows) console.log('   ', x.ROW_LOT_ID, '|', x.ROW_LOT_NAME, '|', x.STOCKTAKE_ITEM_KEY, '|', x.GOODS_NAME, '| sổ', x.BOOK_QTY);
      return rows;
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

    if (phase === 'LOAD') {
      await gridRows('ac1-nap-nha-kho-998', { STOREHOUSE_ID: '998' });
      await gridRows('ac1-nap-ngan-9119000002', { COMPARTMENT_ID: '9119000002' });
      await gridRows('ac1-nap-lo-2426', { STOREHOUSE_ID: '998', COMPARTMENT_ID: '999', LOT_ID: '2426' });
      await gridRows('ac1-nap-lo-90033', { STOREHOUSE_ID: '998', COMPARTMENT_ID: '90032', LOT_ID: '90033' });
    }
    if (phase === 'OPTS') {
      for (const [ca, p] of [['opt-item-lo-2426', { STOREHOUSE_ID: '998', COMPARTMENT_ID: '999', LOT_ID: '2426', ROW_LOT_ID: '2426' }],
        ['opt-item-lo-90033', { STOREHOUSE_ID: '998', COMPARTMENT_ID: '90032', LOT_ID: '90033', ROW_LOT_ID: '90033' }],
        ['opt-rowlot-lo-2426', { STOREHOUSE_ID: '998', COMPARTMENT_ID: '999', LOT_ID: '2426' }, 'ROW_LOT_ID'],
        ['opt-rowlot-nha-kho-998', { STOREHOUSE_ID: '998' }, 'ROW_LOT_ID']]) {
        const fk = ca.startsWith('opt-rowlot') ? 'ROW_LOT_ID' : 'STOCKTAKE_ITEM_KEY';
        const qs = new URLSearchParams({ code: 'BBKK', fieldKey: fk, gridKey: 'STOCKTAKE_RESULT' });
        for (const [k, v] of Object.entries(Object.assign({ DOC_DATE, GOODS_CATEGORY_CODE: 'LT' }, p))) qs.append('p.' + k, v);
        const r = await call('GET', '/business-minutes/field-options?' + qs.toString());
        const d = (r.json && r.json.data) || r.json;
        save(ca, { ca, at: new Date().toISOString(), request: { method: 'GET', url: LOCAL + '/business-minutes/field-options?' + qs.toString() }, response: { http: r.status, body: r.json || r.text.slice(0, 2000) } });
        const arr = Array.isArray(d) ? d : (d && (d.options || d.content)) || [];
        console.log(ca, 'http=' + r.status, 'n=' + arr.length, JSON.stringify(arr.slice(0, 4)).slice(0, 900));
      }
    }
    if (phase === 'RUN2') {
      // 2e lại trên Lô 2875 (hàng 1 "Gạo" là hàng lá); dòng thêm dùng khoá G|0, đơn giá 0 theo nguồn 23797.
      const src = (await gridRows('ac1-nap-lo-2875-run', { STOREHOUSE_ID: '998', COMPARTMENT_ID: '999', LOT_ID: '2875' })).map(strip);
      const g = src[0];
      await create('2c2-lo-2875-sai-hang', 'Lô 2875 (đang có hàng 1): dòng hàng thừa hàng 16', 'CHẶN rowGoodsNotInLot',
        payload('2875', '999', src.concat([extra('16', 'Gạo Tẻ - Hạt ngắn', '5', '0', '2875', g.ROW_LOT_NAME, 10)])));
      await create('2e-lo-co-hang-dung-hang', 'Lô 2875 (đang có hàng 1): dòng hàng thừa hàng 1, ROW_LOT_ID=2875, khoá 1|0', 'LƯU ĐƯỢC 200 Dự thảo',
        payload('2875', '999', src.concat([extra(g.GOODS_ID, g.GOODS_NAME, g.UOM, '0', '2875', g.ROW_LOT_NAME, 10)])));
      await create('2d-lo-trong', 'Lô 90033 (trống): dòng hàng thừa hàng 16 (Danh mục), ROW_LOT_ID=90033, khoá 16|0', 'LƯU ĐƯỢC 200 Dự thảo',
        payload('90033', '90032', [extra('16', 'Gạo Tẻ - Hạt ngắn', '5', '0', '90033', 'QA9-QLVAX Ngăn 01 / QA9-QLVAX Lô 01', 10)]));
    }
    if (phase === 'AC3') {
      // Hồi quy: BB CŨ Đã duyệt 36756 (QĐ 18/QĐ-CC-HN, vị trí 223, không có ROW_LOT_NAME) ⇒ LOT_NAME = vị trí đầu form.
      for (const code of ['BCKK_KCL', 'BCKK_DXXL']) {
        const body = { code, gridKey: 'STOCKTAKE_RESULT', params: { DECISION_NO: '18/QĐ-CC-HN', WAREHOUSE_ID: '223' } };
        const r = await call('POST', '/business-minutes/grid-rows', body);
        const rows = (r.json && r.json.data) || [];
        save('ac3-hoi-quy-' + code, { ca: 'ac3-hoi-quy-' + code, at: new Date().toISOString(), request: { method: 'POST', url: LOCAL + '/business-minutes/grid-rows', body }, response: { http: r.status, rowCount: rows.length, body: r.json || r.text.slice(0, 2000) } });
        console.log('ac3-hoi-quy-' + code, 'http=' + r.status, 'rows=' + rows.length, (r.json && (r.json.detail || r.json.message)) || '');
        for (const x of rows) console.log('   ', x.BBKK_DOC_NO, '|', x.LOT_NAME, '|', x.GOODS_NAME, '|', x.BOOK_QTY, x.ACTUAL_QTY, x.DIFFERENCE_QTY);
      }
    }
    if (phase === 'LOAD2') {
      // Thay Ngăn 9119000002 (STOCK_INVENTORY không có chi tiết/biến động ⇒ nguồn 0 dòng do dữ liệu): Ngăn 89 có hàng 8 × 10000 ở 2 lô.
      await gridRows('ac1-nap-ngan-89', { COMPARTMENT_ID: '89' });
    }
    if (phase === 'RUN') {
      const src = (await gridRows('ac1-nap-lo-2426-run', { STOREHOUSE_ID: '998', COMPARTMENT_ID: '999', LOT_ID: '2426' })).map(strip);
      if (!src.length) throw new Error('Lô 2426 không nạp được dòng nào');
      const g8 = src[0];
      const base = () => src.map((r) => Object.assign({}, r));
      const only = (process.argv[3] || '').split(',').filter(Boolean);
      const want = (k) => !only.length || only.includes(k);
      if (want('2a')) await create('2a-thieu-ngan-lo', 'Lô 2426: dòng hàng thừa (hàng 8) KHÔNG có ROW_LOT_ID', 'CHẶN rowLotRequired',
        payload('2426', '999', base().concat([extra(g8.GOODS_ID, g8.GOODS_NAME, g8.UOM, g8.UNIT_PRICE, null, null, 10)])));
      if (want('2b')) await create('2b-ngoai-cay', 'Lô 2426: dòng hàng thừa ROW_LOT_ID=9119000011 (thuộc nhà kho khác) — request sửa tay', 'CHẶN rowLotOutOfTree',
        payload('2426', '999', base().concat([extra(g8.GOODS_ID, g8.GOODS_NAME, g8.UOM, g8.UNIT_PRICE, '9119000011', 'Ngăn QL1119-LTB N1 / Lô QL1119-LTB L1', 10)])));
      if (want('2c')) await create('2c-lo-co-hang-sai-hang', 'Lô 2426 (đang có hàng 8): dòng hàng thừa hàng 16', 'CHẶN rowGoodsNotInLot',
        payload('2426', '999', base().concat([extra('16', 'Gạo Tẻ - Hạt ngắn', '5', '25000', '2426', 'Ngăn test Kho Phúc Lý / Lôi 02 phúc lý', 10)])));
      if (want('2e')) await create('2e-lo-co-hang-dung-hang', 'Lô 2426: dòng hàng thừa hàng 8, ROW_LOT_ID=2426', 'LƯU ĐƯỢC 200 Dự thảo',
        payload('2426', '999', base().concat([extra(g8.GOODS_ID, g8.GOODS_NAME, g8.UOM, g8.UNIT_PRICE, '2426', g8.ROW_LOT_NAME, 10)])));
      if (want('2d')) await create('2d-lo-trong', 'Lô 90033 (trống): dòng hàng thừa hàng 16, ROW_LOT_ID=90033', 'LƯU ĐƯỢC 200 Dự thảo',
        payload('90033', '90032', [extra('16', 'Gạo Tẻ - Hạt ngắn', '5', '25000', '90033', 'QA9-QLVAX Ngăn 01 / QA9-QLVAX Lô 01', 10)]));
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
