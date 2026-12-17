'use strict';
const path = require('path'); const fs = require('fs');
const { open, WEB } = require('./pw');
const OUT = path.resolve(__dirname, '..');
const URL = WEB + '/document-dynamic/menu/NHAP_HANG_QT/38007?docCode=BBKK&mode=view&goods=MUOI&method=NHAP_CLKK_DK&treeRoot=38005';
(async () => {
  const s = await open({ userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD', outDir: OUT });
  const calls = [];
  s.page.on('response', async (r) => {
    const u = r.url(); if (!u.startsWith(WEB) || !/render/.test(u)) return;
    let body = ''; try { body = await r.text(); } catch (_) {}
    const ct = r.headers()['content-type'] || '';
    calls.push({ method: r.request().method(), url: u.replace(WEB, ''), status: r.status(), ct, len: body.length, body: /pdf|octet/.test(ct) ? '[binary]' : body.slice(0, 3000) });
  });
  try {
    await s.page.goto(URL, { waitUntil: 'domcontentloaded' }); await s.page.waitForTimeout(9000);
    await s.page.getByText(/Xem văn bản/i).first().click(); await s.page.waitForTimeout(6000);
    await s.page.getByRole('button', { name: /Bản in theo mẫu hiện tại/ }).click(); await s.page.waitForTimeout(9000);
    await s.page.screenshot({ path: path.join(OUT, 'anh-cc3-3-ban-in-mau-hien-tai.png') });
  } catch (e) { console.log('LOI', e.message.split('\n')[0]); await s.page.screenshot({ path: path.join(OUT, 'anh-cc3-3-loi.png') }).catch(()=>{}); }
  fs.writeFileSync(path.join(OUT, 'api-cc3-render-mau-hien-tai.json'), JSON.stringify(calls, null, 2), 'utf8');
  console.log(calls.map(c => c.method + ' ' + c.status + ' ' + c.url + ' ' + c.len + ' ' + (c.body||'').slice(0,300)).join('\n'));
  await s.close();
})();
