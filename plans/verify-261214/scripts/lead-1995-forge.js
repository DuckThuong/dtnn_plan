'use strict';
// PM-1995 kiểm phía BE: gửi lại đúng body FE vừa gửi ở bước 3 nhưng Họ tên = "T123 Duyệt" + Chức vụ GIẢ = "Chi cục trưởng"
// (đúng kịch bản lỗi cũ). BE c1a9f1452 phải bỏ giá trị client và tính lại = "Phó Chi cục trưởng".
// Chỉ cho phép PUT /config-engine/api/business-minutes/update.
const fs = require('fs');
const path = require('path');
const { open } = require('./lead-pwh-write');
const OUT = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261214/PM-1995/ghi-dev';
const TAG = 'b3b-api-chuc-vu-gia';

(async () => {
  const src = JSON.parse(fs.readFileSync(path.join(OUT, 'b3-T175-network-allowed-writes.json'), 'utf8'))[0];
  const body = JSON.parse(src.body);
  if (body.docHeaderId !== 14093) throw new Error('body không phải 14093');
  body.attrs.PARTY_A_REP_NAME = 'T123 Duyệt';
  body.attrs.PARTY_A_REP_POSITION = 'Chi cục trưởng';
  const s = await open({ outDir: OUT, logPrefix: TAG + '-', allowWrites: [{ method: 'PUT', re: /^\/config-engine\/api\/business-minutes\/update$/ }] });
  const res = { tag: TAG, sentAt: new Date().toISOString(), sent: { PARTY_A_REP_NAME: body.attrs.PARTY_A_REP_NAME, PARTY_A_REP_POSITION: body.attrs.PARTY_A_REP_POSITION } };
  try {
    const r = await s.apiWrite('PUT', '/config-engine/api/business-minutes/update', body);
    res.status = r.status;
    try { const j = JSON.parse(r.text); res.message = j.message; const a = (j.data && j.data.attrs) || {}; res.respAttrs = { PARTY_A_REP_NAME: a.PARTY_A_REP_NAME, PARTY_A_REP_POSITION: a.PARTY_A_REP_POSITION }; } catch (_) { res.bodyHead = r.text.slice(0, 500); }
  } catch (e) { res.error = e.message; } finally {
    res.blocked = s.blocked;
    fs.writeFileSync(path.join(OUT, TAG + '-ket-qua.json'), JSON.stringify(res, null, 2), 'utf8');
    console.log(JSON.stringify(res, null, 2));
    await s.close();
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
