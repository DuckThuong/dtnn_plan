const { env } = require('./common.js');
(async () => {
  const body = new URLSearchParams({ grant_type: 'password', client_id: 'admin-cli', username: env('DEV_ACC_LUONG_CHICUC3_USER'), password: env('DEV_ACC_LUONG_CHICUC3_PASSWORD'), scope: 'openid' });
  const r = await fetch('http://10.15.24.36:7080/realms/dtnn/protocol/openid-connect/token', { method: 'POST', body });
  const j = await r.json();
  const claims = JSON.parse(Buffer.from(j.access_token.split('.')[1], 'base64url').toString());
  console.log('HTTP', r.status, 'claims:', Object.keys(claims).join(','), '| has sub:', !!claims.sub, '| azp:', claims.azp, '| user:', claims.preferred_username);
})();
