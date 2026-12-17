'use strict';
/* Thăm dò: mở 1 URL bằng luong_chicuc3, chụp ảnh + ghi chữ trên màn. node explore.js <path> <tên-tệp> */
const fs = require('fs');
const path = require('path');
const { open, WEB } = require('./common');

(async () => {
  const [p, name] = process.argv.slice(2);
  const out = path.join(__dirname, '..', 'explore');
  fs.mkdirSync(out, { recursive: true });
  const s = await open(process.env.ACC || 'DEV_ACC_LUONG_CHICUC3');
  try {
    await s.page.goto(WEB + p, { waitUntil: 'domcontentloaded' });
    await s.page.waitForTimeout(9000);
    await s.page.screenshot({ path: path.join(out, name + '.png') });
    const text = await s.page.evaluate(() => document.body.innerText);
    fs.writeFileSync(path.join(out, name + '.txt'), 'URL: ' + s.page.url() + '\n\n' + text, 'utf8');
    console.log('URL:', s.page.url());
    console.log(text.slice(0, 3000));
    console.log('BLOCKED:', JSON.stringify(s.blocked));
  } finally {
    await s.browser.close();
  }
})();
