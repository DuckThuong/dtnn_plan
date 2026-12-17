'use strict';
/* T-297 (T-283) probe: đăng nhập DEV bằng CC-KV3 (DEV_ACC_LUONG_CHICUC3), gọi BE LOCAL :8104 — GET only.
 * Không in/ghi mật khẩu, token. */
const fs = require('fs');
const path = require('path');
const { open } = require('./common.js');

const LOCAL = 'http://localhost:8104/api';
const OUT = path.resolve(__dirname, '..', 'T-283');

(async () => {
  const s = await open('DEV_ACC_LUONG_CHICUC3');
  try {
    if (!s.state.token) throw new Error('không bắt được token');
    const get = async (p) => {
      const r = await fetch(LOCAL + p, { headers: { Authorization: 'Bearer ' + s.state.token } });
      const t = await r.text();
      return { status: r.status, text: t };
    };
    const a = await get('/business-minutes/38017');
    console.log('GET 38017 ->', a.status, a.text.length);
    fs.writeFileSync(path.join(OUT, 'probe-38017.json'), a.text, 'utf8');
    const b = await get('/business-minutes/38007');
    console.log('GET 38007 ->', b.status, b.text.length);
    fs.writeFileSync(path.join(OUT, 'probe-38007.json'), b.text, 'utf8');
  } finally {
    await s.browser.close();
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
