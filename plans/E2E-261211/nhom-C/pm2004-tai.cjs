'use strict';
// PM-2004 (chi Tai file, khong ghi): node pm2004-tai.cjs <goods> <method> <so BB> <tag>
// Danh sach > Tong ket nhap hang > BB xac nhan KL CVHT > dong <so BB> > menu ba cham > Tai file. Chan PUT/DELETE/PATCH.
const { open, OUT } = require('./lib.cjs'); const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
(async () => {
  const [goods, method, so, tag] = process.argv.slice(2);
  const DIR = path.join(__dirname, 'tai-ve'); fs.mkdirSync(DIR, { recursive: true });
  const { b, page, BASE } = await open('DTNN_ADMIN');
  await page.route('**/*', (r) => (['PUT', 'DELETE', 'PATCH'].includes(r.request().method()) ? r.abort() : r.continue()));
  page.on('response', (r) => { const u = r.url(); if (/render|download|export/i.test(u)) console.log('RESP', r.status(), r.request().method(), u.replace(/^https?:\/\/[^/]+/, '').split('?')[0], r.headers()['content-type']); });
  try {
    await page.goto(BASE + `/document-dynamic/menu/NHAP_HANG_QT?goods=${goods}&method=${method}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);
    await page.locator('p-tab', { hasText: 'Tổng kết nhập hàng' }).first().click(); await page.waitForTimeout(4000);
    await page.locator('p-tab', { hasText: 'BB xác nhận KL CVHT' }).first().click(); await page.waitForTimeout(6000);
    const inp = page.locator('input[placeholder="Nhập số biên bản"]').first();
    if (await inp.count()) { await inp.fill(so); await inp.press('Enter'); await page.waitForTimeout(5000); }
    const row = page.locator('tr', { hasText: so }).first();
    console.log('so dong khop', await page.locator('tr', { hasText: so }).count());
    await row.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, `pm2004-${tag}-1-danh-sach.png`) });
    await row.locator('button').last().click(); await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, `pm2004-${tag}-2-menu-ba-cham.png`) });
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.getByText('Tải file', { exact: true }).locator('visible=true').first().click()]);
    const name = dl.suggestedFilename(); const out = path.join(DIR, `${tag}-${name}`); await dl.saveAs(out);
    const sha = crypto.createHash('sha256').update(fs.readFileSync(out)).digest('hex');
    console.log('TAI VE', JSON.stringify(name), fs.statSync(out).size, 'SHA256', sha);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, `pm2004-${tag}-3-sau-tai.png`) });
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
