'use strict';
const fs = require('fs'); const path = require('path');
const pwh = require('./lead-pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2061');
const FILE = process.argv[2] || path.join(OUT, 'lead-import-11-12-2026.xlsx');
const TAG = process.argv[3] || 'lead-2061';
(async () => {
  const s = await pwh.open({ outDir: OUT });
  const { page } = s; const log = { file: path.basename(FILE) };
  page.on('response', async (res) => { if (/grid-import/.test(res.url())) { try { log.importStatus = res.status(); log.importBody = (await res.text()).slice(0, 3000); } catch (e) {} } });
  try {
    await page.goto(pwh.WEB + '/document-dynamic/menu/NHAP_HANG_QT/34062?docCode=NHVK&mode=view&goods=VT&method=NHAP_DTHAU', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(14000);
    const row = page.locator('tr', { hasText: 'PNK/' }).first();
    log.row = (await row.innerText()).replace(/\s+/g, ' ');
    await row.click(); await page.waitForTimeout(7000);
    const btn = page.locator('button:visible', { hasText: 'Nhập từ Excel' }).first();
    const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 20000 }), btn.click()]);
    await fc.setFiles(FILE);
    await page.waitForTimeout(9000);
    log.toasts = await page.locator('.p-toast-message, .p-toast-detail, [role=alert]').allInnerTexts();
    const body = await page.locator('body').innerText();
    const i = body.indexOf('E2E-261214');
    log.around = i >= 0 ? body.slice(Math.max(0, i - 300), i + 400) : 'không thấy serial E2E trên màn';
    log.dialogs = await page.locator('.p-dialog:visible').allInnerTexts();
    await page.screenshot({ path: path.join(OUT, TAG + '-sau-import.png'), fullPage: true });
  } catch (e) { log.error = e.message; }
  finally { log.blocked = s.blocked; fs.writeFileSync(path.join(OUT, TAG + '.json'), JSON.stringify(log, null, 2)); console.log(JSON.stringify(log, null, 1)); await s.close(); }
})();