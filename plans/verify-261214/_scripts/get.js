'use strict';
// node get.js <outFile|-> <path> [<path>...] — chỉ GET qua tài khoản quản trị của phòng; lưu đủ phản hồi.
const fs = require('fs');
const { call } = require('C:/Users/thuongtd6/Desktop/FPT/DTNN/tools/dev-sql-runner/dev-api.js');

(async () => {
  const [out, ...paths] = process.argv.slice(2);
  const res = [];
  for (const p of paths) {
    const r = await call('GET', p);
    res.push({ path: p, status: r.status, body: r.text.length > 20000 ? r.text.slice(0, 20000) + '…' : r.text });
    console.log(p, '=>', r.status, r.text.slice(0, 300).replace(/\s+/g, ' '));
  }
  if (out !== '-') fs.writeFileSync(out, JSON.stringify(res, null, 2), 'utf8');
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
