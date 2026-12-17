#!/usr/bin/env node
/*
 * Gọi API DEV bằng tài khoản lấy từ bi-mat.env (password grant client admin-cli). KHÔNG in token / mật khẩu.
 *   node call-as.js <ENV_PREFIX> <METHOD> <path> [body.json] [outFile]
 *   ENV_PREFIX vd DEV_ACC_GIAMSAT_LUONG  => đọc <PREFIX>_USER / <PREFIX>_PASSWORD
 */
'use strict';
const fs = require('fs');
const path = require('path');

const BASE = 'http://10.15.24.72:8095';
const TOKEN_URL = 'http://10.15.24.36:7080/realms/dtnn/protocol/openid-connect/token';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');

function env(name) {
  const line = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(name + '='));
  if (!line) throw new Error('thiếu ' + name);
  return line.slice(name.length + 1).trim();
}

async function token(prefix) {
  const body = new URLSearchParams({
    grant_type: 'password', client_id: 'admin-cli',
    username: env(prefix + '_USER'), password: env(prefix + '_PASSWORD'),
  });
  const r = await fetch(TOKEN_URL, { method: 'POST', body });
  if (!r.ok) throw new Error('lấy token lỗi HTTP ' + r.status);
  return (await r.json()).access_token;
}

async function main() {
  const [prefix, method, p, bodyFile, outFile] = process.argv.slice(2);
  const t = await token(prefix);
  const body = bodyFile && bodyFile !== '-' ? fs.readFileSync(bodyFile, 'utf8') : undefined;
  const r = await fetch(BASE + p, {
    method: method.toUpperCase(),
    headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
    body,
  });
  const text = await r.text();
  const line = `${new Date().toISOString()} ${prefix}_USER ${method.toUpperCase()} ${p} -> HTTP ${r.status}`;
  console.log(line);
  console.log(text.slice(0, 3000));
  if (outFile) fs.writeFileSync(outFile, line + '\n' + (bodyFile && bodyFile !== '-' ? 'BODY: ' + body + '\n' : '') + text, 'utf8');
}
main().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
