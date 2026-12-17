'use strict';
/* CHỈ ĐỌC. Tìm BCKQ Đã duyệt ở nhánh Kết thúc (chứng từ cùng QĐ bị khoá Hủy) mà Đổi người ký được (canChangeCancelUser).
 * node find-bckq.js <pairs "bckq:sib,..."> <out.json>. Không ghi token. */
const fs = require('fs');
const { getToken, who, call } = require('../lib');

(async () => {
  const [pairsArg, out] = process.argv.slice(2);
  const pairs = pairsArg.split(',').map((p) => p.split(':').map(Number));
  const t = await getToken('DTNN_ADMIN');
  console.log('đăng nhập', who(t));
  const flags = await call(t, 'POST', '/business-minutes/row-flags', pairs.map((p) => p[1]));
  const locked = new Set((flags.json?.data || []).filter((f) => f.cancelLocked).map((f) => f.docHeaderId));
  const rows = [];
  for (const [bckq, sib] of pairs) {
    if (!locked.has(sib)) continue;
    const r = await call(t, 'GET', `/business-minutes/${bckq}`);
    const d = r.json?.data || {};
    const row = { bckq, sib, sibLocked: true, docNo: d.docNo, can: d.canChangeCancelUser };
    rows.push(row);
    console.log(JSON.stringify(row));
  }
  fs.writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), rowFlagsHttp: flags.status, lockedSiblings: [...locked], rows }, null, 1), 'utf8');
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
