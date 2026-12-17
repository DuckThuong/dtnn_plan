'use strict';
// Chỉ ghi lại nguyên văn JSON render của LNK để biết cấu trúc ô (không sửa gì).
const fs = require('fs'), path = require('path');
module.exports.handle = async (route, r) => {
  if (!/business-minutes\/render\?code=LNK/.test(r.url())) return false;
  const res = await route.fetch(); const t = await res.text();
  fs.writeFileSync(path.join(__dirname, 'render-' + (process.env.TAGR || 'x') + '.json'), t);
  await route.fulfill({ response: res, body: t });
  return true;
};
