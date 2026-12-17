'use strict';
// Danh sách > Tổng kết nhập hàng > BB xác nhận KL CVHT > dòng <số BB> > ⋮ > Tải file (DEV, chỉ đọc).
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { open, WEB } = require('./pw');
const OUT = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261214/PM-2004';
const DL = path.join(OUT, 'tai-ve');
fs.mkdirSync(DL, { recursive: true });

const CASES = [
  // goods, method, số BB, tag
  ['LT', 'NHAP_DTHAU', 'BBXNKL/0727/2026/CC-HN', '29113-png'],
  ['LT', 'NHAP_DTHAU', 'BBXNKL/0708/2026/CC-HN', '21938-png70b'],
  ['LT', 'NHAP_TTIEP', 'BBXNKL/0640/2026/CC-HN', '14711-txt'],
  ['VT', 'NHAP_DTHAU', 'BBXNKL/0067/2026/CC-HN', '3985-xlsx'],
  ['LT', 'NHAP_DTHAU', 'BBXNKL/0788/2026/CC-HN', '36534-pdf'],
];

(async () => {
  const s = await open({ outDir: OUT, downloads: true });
  const rows = [];
  const renders = [];
  s.page.on('response', (r) => { const u = r.url(); if (/\/render/.test(u)) renders.push({ url: u.replace(WEB, ''), status: r.status(), contentType: r.headers()['content-type'], disposition: r.headers()['content-disposition'] }); });
  try {
    for (const [goods, method, so, tag] of CASES) {
      const row = { tag, so };
      try {
        await s.page.goto(WEB + `/document-dynamic/menu/NHAP_HANG_QT?goods=${goods}&method=${method}`, { waitUntil: 'domcontentloaded' });
        await s.page.waitForTimeout(6000);
        await s.page.locator('p-tab', { hasText: 'Tổng kết nhập hàng' }).first().click(); await s.page.waitForTimeout(3000);
        await s.page.locator('p-tab', { hasText: 'BB xác nhận KL CVHT' }).first().click(); await s.page.waitForTimeout(5000);
        const inp = s.page.locator('input[placeholder="Nhập số biên bản"]').first();
        if (await inp.count()) { await inp.fill(so); await inp.press('Enter'); await s.page.waitForTimeout(5000); }
        const r = s.page.locator('tr', { hasText: so }).first();
        row.rowsMatched = await s.page.locator('tr', { hasText: so }).count();
        await r.scrollIntoViewIfNeeded();
        await r.locator('button').last().click(); await s.page.waitForTimeout(1500);
        await s.page.screenshot({ path: path.join(OUT, `ui-${tag}-menu.png`) });
        const before = renders.length;
        const [dl] = await Promise.all([
          s.page.waitForEvent('download', { timeout: 60000 }),
          s.page.getByText('Tải file', { exact: true }).locator('visible=true').first().click(),
        ]);
        const name = dl.suggestedFilename();
        const out = path.join(DL, `${tag}__${name}`);
        await dl.saveAs(out);
        const buf = fs.readFileSync(out);
        Object.assign(row, {
          suggestedFilename: name, size: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex').toUpperCase(),
          magic: buf.subarray(0, 8).toString('hex'), render: renders.slice(before),
        });
      } catch (e) {
        row.error = e.message.split('\n')[0];
        await s.page.screenshot({ path: path.join(OUT, `ui-${tag}-loi.png`) }).catch(() => {});
      }
      rows.push(row);
      console.log(JSON.stringify(row));
    }
  } finally {
    fs.writeFileSync(path.join(OUT, 'tai-file.json'), JSON.stringify(rows, null, 2));
    await s.close();
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
