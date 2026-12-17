'use strict';
const path = require('path');
const fs = require('fs');
const { open, WEB } = require('./pw');
const OUT = path.resolve(__dirname, '..');
const USER = process.argv[2] || 'DEV_ACC_LUONG_CHICUC3';
const TAG = process.argv[3] || 'cc3';
const URL = WEB + '/document-dynamic/menu/NHAP_HANG_QT/38007?docCode=BBKK&mode=view&goods=MUOI&method=NHAP_CLKK_DK&treeRoot=38005';
(async () => {
  const s = await open({ userKey: USER + '_USER', passKey: USER + '_PASSWORD', outDir: OUT });
  const calls = [];
  s.page.on('response', async (r) => {
    const u = r.url();
    if (!u.startsWith(WEB) || !/\/api\//.test(u)) return;
    const rq = r.request();
    let body = ''; try { body = (await r.text()); } catch (_) {}
    calls.push({ t: Date.now(), method: rq.method(), url: u.replace(WEB, ''), reqBody: rq.postData() ? rq.postData().slice(0, 4000) : null, status: r.status(), ct: r.headers()['content-type'], len: body.length, body: /pdf|octet/.test(r.headers()['content-type'] || '') ? '[binary]' : body.slice(0, 6000) });
  });
  try {
    await s.page.goto(URL, { waitUntil: 'domcontentloaded' });
    await s.page.waitForTimeout(9000);
    await s.page.screenshot({ path: path.join(OUT, `anh-${TAG}-1-chi-tiet.png`) });
    const marker = calls.length;
    const btn = s.page.getByRole('button', { name: /Xem văn bản/i }).first();
    console.log('so nut Xem van ban:', await s.page.getByText(/Xem văn bản/i).count());
    if (await btn.count()) { await btn.click(); } else { await s.page.getByText(/Xem văn bản/i).first().click(); }
    await s.page.waitForTimeout(8000);
    await s.page.screenshot({ path: path.join(OUT, `anh-${TAG}-2-sau-bam-xem.png`) });
    fs.writeFileSync(path.join(OUT, `api-${TAG}-sau-bam-xem.json`), JSON.stringify(calls.slice(marker), null, 2), 'utf8');
  } catch (e) { console.log('LOI', e.message.split('\n')[0]); await s.page.screenshot({ path: path.join(OUT, `anh-${TAG}-loi.png`) }).catch(()=>{}); }
  fs.writeFileSync(path.join(OUT, `api-${TAG}-tat-ca.json`), JSON.stringify(calls, null, 2), 'utf8');
  console.log(calls.map(c => c.method + ' ' + c.status + ' ' + c.url.slice(0, 140)).join('\n'));
  await s.close();
})();
