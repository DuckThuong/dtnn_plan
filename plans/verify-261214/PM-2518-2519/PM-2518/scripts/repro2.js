'use strict';
/* CHỈ ĐỌC: bấm tab "Bản in theo mẫu hiện tại" + GET render các biến thể. Không ghi. */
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
    let body = ''; try { body = await r.text(); } catch (_) {}
    const ct = r.headers()['content-type'] || '';
    calls.push({ method: r.request().method(), url: u.replace(WEB, ''), status: r.status(), ct, len: body.length, body: /pdf|octet/.test(ct) ? '[binary]' : body.slice(0, 3000) });
  });
  try {
    await s.page.goto(URL, { waitUntil: 'domcontentloaded' });
    await s.page.waitForTimeout(9000);
    await s.page.getByRole('button', { name: /Xem văn bản/i }).first().click();
    await s.page.waitForTimeout(7000);
    const m = calls.length;
    const tab = s.page.getByText(/Bản in theo mẫu hiện tại/i).first();
    if (await tab.count()) { await tab.click(); await s.page.waitForTimeout(8000); }
    await s.page.screenshot({ path: path.join(OUT, `anh-${TAG}-3-tab-mau-hien-tai.png`) });
    fs.writeFileSync(path.join(OUT, `api-${TAG}-tab-mau-hien-tai.json`), JSON.stringify(calls.slice(m), null, 2), 'utf8');
    const variants = [
      '/config-engine/api/business-minutes/38007/render?attachment=false&view=true',
      '/config-engine/api/business-minutes/38007/render?attachment=false&view=true&hideUnissuedDocNo=true',
      '/config-engine/api/business-minutes/38007/render?attachment=false',
    ];
    const res = [];
    for (const v of variants) { const r = await s.apiGet(v); res.push({ url: v, status: r.status, ct: r.contentType, len: r.text.length, body: /pdf/.test(r.contentType || '') ? '[binary]' : r.text.slice(0, 1500) }); }
    fs.writeFileSync(path.join(OUT, `api-${TAG}-render-bien-the.json`), JSON.stringify(res, null, 2), 'utf8');
    console.log(JSON.stringify(res.map(x => [x.status, x.ct, x.len, x.url, x.body.slice(0, 200)])));
  } catch (e) { console.log('LOI', e.message.split('\n')[0]); }
  console.log(calls.slice(-8).map(c => c.method + ' ' + c.status + ' ' + c.ct + ' ' + c.url.slice(0, 140) + ' ' + (c.body || '').slice(0, 200)).join('\n'));
  await s.close();
})();
