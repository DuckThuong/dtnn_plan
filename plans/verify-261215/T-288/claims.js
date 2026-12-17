'use strict';
// In TÊN claim + vài giá trị không nhạy cảm của token admin-cli (không in token).
const fs = require('fs');
const path = require('path');
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(n + '=')).slice(n.length + 1).trim();
(async () => {
  const prefix = process.argv[2];
  const body = new URLSearchParams({ grant_type: 'password', client_id: 'admin-cli', username: env(prefix + '_USER'), password: env(prefix + '_PASSWORD') });
  const r = await fetch('http://10.15.24.36:7080/realms/dtnn/protocol/openid-connect/token', { method: 'POST', body });
  const t = (await r.json()).access_token;
  const c = JSON.parse(Buffer.from(t.split('.')[1], 'base64url').toString('utf8'));
  console.log('claims:', Object.keys(c).join(','));
  console.log('sub' in c ? 'sub có' : 'sub THIẾU', '| azp=' + c.azp, '| preferred_username=' + c.preferred_username, '| scope=' + c.scope);
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
