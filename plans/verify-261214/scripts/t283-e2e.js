'use strict';
/* T-297 (T-283) E2E local: đăng nhập DEV bằng CC-KV3 (DEV_ACC_LUONG_CHICUC3), gọi BE LOCAL :8104.
 * Chỉ ghi BB kiểm kê DỰ THẢO (POST /create, PUT /update, DELETE /delete/{id} do chính script tạo). KHÔNG submit/approve/gửi thông báo.
 * Dùng: node t283-e2e.js <case,case,...>   (xem CASES). Kết quả nối vào ../T-283/e2e-log.jsonl. Không in/ghi mật khẩu, token. */
const fs = require('fs');
const path = require('path');
const { open } = require('./common.js');

const LOCAL = 'http://localhost:' + (process.env.BE_PORT || '8104') + '/api';
const OUT = path.resolve(__dirname, '..', 'T-283');
const LOG = path.join(OUT, 'e2e-log.jsonl');
const IDS = path.join(OUT, 'e2e-ids.json'); // id BB do script tạo (để cập nhật / xoá)

const NHA_KHO = '91889'; const NGAN = '91890';
const LO1 = '91891'; const LO2 = '92272'; const LO3 = '92273';
// QĐ kiểm kê KV3: 22 (BB 38007 Đã duyệt ở LO1) và 04 (không có BB hoạt động)
const QD22 = { no: '22/QĐ-CC-KV3', id: 38006 };
const QD04 = { no: '04/QĐ-CC-KV3', id: 37367 };

function payload(qd, level, lot, book) {
  const b = book || '1000';
  const diff = String(1000 - Number(b));
  const attrs = {
    DECISION_NO: qd.no, BRANCH_UNIT_ID: '90055', NH_SELECTED_SITE: '90056', STOREHOUSE_ID: NHA_KHO,
    NH_TEAM_LEADER_COUNT: '1', NH_TEAM_SECRETARY_COUNT: '1', GOODS_CATEGORY_CODE: 'MUOI', STOCKTAKE_KIND: 'TongKiemKe',
    NH_SUM_STOCKTAKE_RESULT_BOOK_QTY: b, NH_SUM_STOCKTAKE_RESULT_ACTUAL_QTY: '1000', NH_SUM_STOCKTAKE_RESULT_DIFFERENCE_QTY: diff,
    DOC_DATE: '2026-12-14T17:40',
  };
  if (level === 'NHA_KHO') attrs.WAREHOUSE_ID = NHA_KHO;
  if (level === 'NGAN') { attrs.COMPARTMENT_ID = NGAN; attrs.WAREHOUSE_ID = NGAN; }
  if (level === 'LO') { attrs.COMPARTMENT_ID = NGAN; attrs.LOT_ID = lot; attrs.WAREHOUSE_ID = lot; }
  return {
    direction: 'IMPORT', docTypeCode: 'BBKK', warehouseId: Number(attrs.WAREHOUSE_ID), approvalStatus: 'DuThao',
    attrs,
    gridAttrs: {
      STOCKTAKE_RESULT: [{ ACTUAL_QTY: '1000', BOOK_QTY: b, DIFFERENCE_QTY: diff, GOODS_ID: '52', GOODS_NAME: 'Muoi Iot', NH_SOURCE_ROW: '1', STOCKTAKE_ITEM_KEY: '52|10000', UNIT_PRICE: '10000', UOM: '5' }],
      STOCKTAKE_TEAM: [
        { MEMBER_NAME: 'luong_qlh_cc3', MEMBER_POSITION: 'Trưởng phòng KH&QLHDT (demo)', MEMBER_ROLE: 'Tổ trưởng' },
        { MEMBER_NAME: 'thuong_test', MEMBER_POSITION: 'Trưởng điểm kho', MEMBER_ROLE: 'Thư ký' },
      ],
    },
    crossRefs: [{ linkDocHeaderId: qd.id, linkType: 'DECISION', seqNo: 1 }],
  };
}

// id: tên ca; label: mô tả; body: payload tạo; save: lưu id BB tạo được dưới tên này
const CASES = {
  A1: { label: 'QĐ22 tạo BB cấp NGĂN khi LÔ con (91891) đã có BB Đã duyệt 38007 → chặn', q: QD22, level: 'NGAN' },
  A2: { label: 'QĐ22 tạo BB cấp NHÀ KHO khi LÔ con đã có BB Đã duyệt → chặn', q: QD22, level: 'NHA_KHO' },
  A3: { label: 'QĐ22 tạo BB đúng LÔ 91891 (trùng hẳn) → chỉ luật UNIQUE_SCOPED 9279 báo (một câu, không phải warehouseTaken)', q: QD22, level: 'LO', lot: LO1 },
  A4: { label: 'QĐ22 tạo BB Lô anh em 92272 (không chồng) → lưu được (Dự thảo)', q: QD22, level: 'LO', lot: LO2, save: 'A4' },
  B1: { label: 'QĐ04 tạo BB cấp NGĂN (chưa có BB nào hoạt động) → lưu được (Dự thảo)', q: QD04, level: 'NGAN', save: 'B1' },
  B2: { label: 'QĐ04 lưu BB cấp LÔ con 91891 khi NGĂN cha có BB Dự thảo → chặn', q: QD04, level: 'LO', lot: LO1 },
  B3: { label: 'QĐ04 lưu BB cấp NHÀ KHO khi NGĂN con có BB Dự thảo → chặn (chiều ngược)', q: QD04, level: 'NHA_KHO' },
  B4: { label: 'QĐ04 tạo lại BB đúng NGĂN (trùng hẳn) khi đã có Dự thảo → chỉ 9279 báo', q: QD04, level: 'NGAN' },
  B5: { label: 'QĐ04 SỬA chính BB Dự thảo B1 (giữ nguyên vị trí) → lưu được (loại chính nó)', q: QD04, level: 'NGAN', update: 'B1' },
  B6: { label: 'QĐ04 SỬA BB B1 đổi vị trí sang Lô 92273 (vẫn trong cây, chỉ chồng chính nó) → lưu được', q: QD04, level: 'LO', lot: LO3, update: 'B1' },
  C1: { label: 'QĐ04 sau khi B1 dời xuống Lô 92273: tạo BB NGĂN → chặn (Dự thảo ở hậu duệ)', q: QD04, level: 'NGAN' },
  C2: { label: 'QĐ04 sau B6: tạo BB Lô 92272 anh em (không chồng) → lưu được', q: QD04, level: 'LO', lot: LO2, save: 'C2' },
  // Ca cấp Lô dùng đúng số sổ sách (20000 = tồn Lô 91891 tại 14/12 17:40, tra theo nguồn 12483) — chạy được khi DEV chưa áp D22 (chỉ Lô chọn được)
  L1: { label: 'QĐ04 tạo BB Lô 91891 (QĐ22 đã có BB Đã duyệt 38007 cùng Lô) → lưu được: khác QĐ không chặn', q: QD04, level: 'LO', lot: LO1, book: '20000', save: 'L1' },
  L2: { label: 'QĐ04 tạo lại BB đúng Lô 91891 khi L1 Dự thảo → chặn MỘT câu của luật 9279 (Dự thảo giữ chỗ, guard không báo lần 2)', q: QD04, level: 'LO', lot: LO1, book: '20000' },
  L3: { label: 'QĐ04 SỬA chính BB L1 giữ nguyên Lô → lưu được (loại chính nó)', q: QD04, level: 'LO', lot: LO1, book: '20000', update: 'L1' },
  DEL: { label: 'Dọn: xoá mềm các BB Dự thảo do script tạo', del: true },
};

const readIds = () => (fs.existsSync(IDS) ? JSON.parse(fs.readFileSync(IDS, 'utf8')) : {});

(async () => {
  const wanted = (process.argv[2] || '').split(',').filter(Boolean);
  if (!wanted.length) { console.log('Các ca: ' + Object.keys(CASES).join(', ')); return; }
  const s = await open('DEV_ACC_LUONG_CHICUC3');
  try {
    if (!s.state.token) throw new Error('không bắt được token');
    const call = async (method, p, body) => {
      const r = await fetch(LOCAL + p, {
        method, headers: { Authorization: 'Bearer ' + s.state.token, 'Content-Type': 'application/json', 'X-Doc-Screen': 'DOCUMENT_MANAGEMENT' },
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) { /* */ }
      return { status: r.status, json, text };
    };
    for (const id of wanted) {
      const c = CASES[id]; if (!c) { console.log('Không có ca ' + id); continue; }
      const ids = readIds();
      let res; let req = null;
      if (c.del) {
        res = [];
        for (const [k, v] of Object.entries(ids)) { const r = await call('DELETE', '/business-minutes/delete/' + v); res.push({ k, v, status: r.status, msg: (r.json && (r.json.message || r.json.detail)) }); }
        console.log(id, JSON.stringify(res));
        fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), case: id, label: c.label, result: res }) + '\n');
        continue;
      }
      req = payload(c.q, c.level, c.lot, c.book);
      if (c.update) { const cur = (await call('GET', '/business-minutes/' + ids[c.update])).json; req.docHeaderId = ids[c.update]; req.docNo = cur && cur.data && cur.data.docNo; }
      const r = c.update ? await call('PUT', '/business-minutes/update', req) : await call('POST', '/business-minutes/create', req);
      const data = r.json && r.json.data;
      const out = {
        at: new Date().toISOString(), case: id, label: c.label, http: r.status,
        message: r.json && (r.json.detail || r.json.message), code: r.json && r.json.code,
        docHeaderId: data && data.docHeaderId, docNo: data && data.docNo, approvalStatus: data && data.approvalStatus,
      };
      if (c.save && out.docHeaderId) { const cur = readIds(); cur[c.save] = out.docHeaderId; fs.writeFileSync(IDS, JSON.stringify(cur, null, 2)); }
      if (c.update && r.status === 200) out.warehouseAfter = data && data.warehouseId;
      console.log(JSON.stringify(out));
      fs.appendFileSync(LOG, JSON.stringify(out) + '\n');
    }
  } finally {
    await s.browser.close();
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
