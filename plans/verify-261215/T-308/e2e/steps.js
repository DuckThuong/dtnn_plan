'use strict';
/* Chạy một chuỗi request bằng tài khoản <PREFIX> (SSO thật), ghi request/response ra <out.txt>. KHÔNG ghi token / mật khẩu.
 *   node steps.js <PREFIX> <steps.json> <out.txt>
 *   step = { name, method, path, body?, base?: "LOCAL"(mặc định, http://localhost:8104/api) | "WEB" (gateway DEV http://10.15.24.72:8095) } */
const fs = require('fs');
const { getToken, who, call, LOCAL, WEB } = require('./lib');

(async () => {
  const [prefix, stepsFile, out] = process.argv.slice(2);
  const steps = JSON.parse(fs.readFileSync(stepsFile, 'utf8').replace(/^﻿/, ''));
  const t = await getToken(prefix);
  const lines = [`# ${new Date().toISOString()} đăng nhập SSO ${prefix}_USER: ${who(t)}`];
  for (const s of steps) {
    const base = s.base === 'WEB' ? WEB : LOCAL;
    const r = await call(t, s.method, s.path, s.body, base);
    const head = `## ${new Date().toISOString()} [${s.name || ''}] ${s.method} ${base}${s.path} -> HTTP ${r.status}`
      + (s.body !== undefined ? `\nBODY: ${JSON.stringify(s.body)}` : '');
    console.log(head);
    console.log(r.text.slice(0, s.max || 1500));
    lines.push(head, 'RESPONSE: ' + r.text);
  }
  fs.writeFileSync(out, lines.join('\n') + '\n', 'utf8');
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
