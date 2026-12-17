'use strict';
/* PM-2065 lần 2: tài khoản quản trị, danh sách Nhập hàng vào kho (VT · method argv[2], mặc định NHAP_DTHAU), ghi cột + dòng,
 * tìm dòng theo số PNK (argv[3..]) bằng ô tìm kiếm nếu có, bấm Xuất danh sách — CHỈ ĐỌC (export là POST đọc). */
const fs = require('fs'); const path = require('path');
const { open, WEB } = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2065', 'lan-2');
fs.mkdirSync(OUT, { recursive: true });
const METHOD = process.argv[2] || 'NHAP_DTHAU';
const PNKS = process.argv.slice(3);

(async () => {
  const s = await open({ outDir: OUT, downloads: true });
  const { page } = s;
  const log = { method: METHOD, exportBodies: [] };
  page.on('request', (q) => { if (/\/export/.test(q.url()) && q.method() === 'POST') log.exportBodies.push((q.postData() || '').slice(0, 1500)); });
  try {
    await page.goto(`${WEB}/document-dynamic/menu/NHAP_HANG_QT?goods=VT&method=${METHOD}&tab=sp_NHVK`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(10000);
    log.url = page.url();
    log.headers = await page.locator('table thead th:visible').evaluateAll((els) => els.map((e) => (e.innerText || '').trim()).filter(Boolean));
    log.rows = await page.locator('table tbody tr:visible').evaluateAll((els) => els.slice(0, 15).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()));
    log.paging = (await page.locator('[class*=paginator], [class*=pagination]').allInnerTexts()).map((t) => t.replace(/\s+/g, ' '));
    await page.screenshot({ path: path.join(OUT, `list-${METHOD}.png`), fullPage: true });
    const search = page.locator('input[placeholder*="Tìm"], input[placeholder*="tìm"]').first();
    log.found = {};
    for (const pnk of PNKS) {
      if (!(await search.count())) { log.found[pnk] = 'không có ô tìm kiếm'; break; }
      await search.fill(pnk); await search.press('Enter'); await page.waitForTimeout(5000);
      log.found[pnk] = await page.locator('table tbody tr:visible').evaluateAll((els) => els.slice(0, 5).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()));
      await page.screenshot({ path: path.join(OUT, `list-${METHOD}-${pnk.split('/')[1]}.png`), fullPage: true });
    }
    if (PNKS.length && (await search.count())) { await search.fill(''); await search.press('Enter'); await page.waitForTimeout(5000); }
    const btn = page.locator('button:visible', { hasText: 'Xuất danh sách' }).first();
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), btn.click()]);
    const f = path.join(OUT, `export-${METHOD}-${dl.suggestedFilename()}`);
    await dl.saveAs(f); log.export = f;
  } catch (e) {
    log.error = e.message;
    await page.screenshot({ path: path.join(OUT, `loi-${METHOD}.png`), fullPage: true }).catch(() => {});
  } finally {
    log.blocked = s.blocked;
    log.exportCalls = s.responses.filter((r) => /export/i.test(r.url));
    fs.writeFileSync(path.join(OUT, `list-${METHOD}.json`), JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify(log, null, 1));
    await s.close();
  }
})();
