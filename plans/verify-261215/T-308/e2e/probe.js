'use strict';
/* Dò dữ liệu (CHỈ ĐỌC): với tài khoản <PREFIX>, gọi BE local GET /business-minutes/{id} + POST /row-flags cho danh sách id,
 * ghi docTypeCode, approvalStatus, canChangeCancelUser, cancelLocked, cancelUser. node probe.js <PREFIX> <ids,...> <out.json> */
const fs = require('fs');
const { getToken, who, call } = require('./lib');

(async () => {
  const [prefix, idsArg, out] = process.argv.slice(2);
  const ids = idsArg.split(',').map(Number);
  const t = await getToken(prefix);
  console.log('đăng nhập', prefix, who(t));
  const flags = await call(t, 'POST', '/business-minutes/row-flags', ids);
  const fm = {};
  (flags.json?.data || []).forEach((f) => { fm[f.docHeaderId] = f; });
  const rows = [];
  for (const id of ids) {
    const r = await call(t, 'GET', `/business-minutes/${id}`);
    const d = r.json?.data || {};
    const row = { id, http: r.status, docNo: d.docNo, type: d.docTypeCode, st: d.approvalStatus, can: d.canChangeCancelUser,
      locked: fm[id]?.cancelLocked, cancelUser: fm[id]?.cancelUser, msg: r.status !== 200 ? (r.json?.detail || r.json?.message || r.text.slice(0, 200)) : undefined };
    rows.push(row);
    console.log(JSON.stringify(row));
  }
  fs.writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), prefix, rowFlagsHttp: flags.status, rows }, null, 1), 'utf8');
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
