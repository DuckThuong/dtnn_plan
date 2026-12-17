'use strict';
/*
 * T-346 / PM-2543 — E2E giao diện (FE :4400, BE local :8104): mở LNK Dự thảo ở chế độ Sửa, nhập Ghi chú dòng hàng,
 * Lưu, mở lại chế độ Xem. Ghi request PUT + response render ra log-ui.json. KHÔNG in mật khẩu / token.
 *   node e2e-ui.cjs <docHeaderId> <ghi chú> [goods=LT] [method=NHAP_DCNB]
 */
const fs = require('fs');
const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FE = 'http://localhost:4400';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => { const l = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((x) => x.startsWith(n + '=')); if (!l) throw new Error('thiếu ' + n); return l.slice(n.length + 1).trim(); };
const OUT = __dirname;
const TAG = process.argv[2] + '-' + (process.env.T346_ACC || 'DTNN_ADMIN');

(async () => {
  const [id, note, goods = 'LT', method = 'NHAP_DCNB'] = process.argv.slice(2);
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const log = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
    const page = await ctx.newPage();
    page.on('request', (r) => {
      if (r.url().includes('/config-engine/api/business-minutes') && ['PUT', 'POST'].includes(r.method()) && /update|create/.test(r.url())) {
        let body = r.postData() || '';
        try { const j = JSON.parse(body); body = { docHeaderId: j.docHeaderId, gridAttrsGOODS: j.gridAttrs && j.gridAttrs.GOODS }; } catch (_) { /* giữ nguyên */ }
        log.push({ t: new Date().toISOString(), kind: 'request', method: r.method(), url: r.url().replace(FE, ''), body });
      }
    });
    page.on('response', async (r) => {
      const u = r.url();
      if (u.includes('/config-engine/api/business-minutes/render') || /business-minutes\/update/.test(u)) {
        try {
          const j = await r.json();
          const grids = j.data && j.data.grids;
          const g = Array.isArray(grids) ? grids.find((x) => x.gridKey === 'GOODS') : null;
          log.push({ t: new Date().toISOString(), kind: 'response', status: r.status(), url: u.replace(FE, ''),
            GOODS_rows0: g ? g.rows[0] : (j.data && j.data.gridAttrs && j.data.gridAttrs.GOODS && j.data.gridAttrs.GOODS[0]) });
        } catch (_) { /* không phải JSON */ }
      }
    });
    await page.goto(FE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    await page.locator('input[name=username], #username').first().fill(env((process.env.T346_ACC || 'DTNN_ADMIN') + '_USER'));
    await page.locator('input[name=password], #password').first().fill(env((process.env.T346_ACC || 'DTNN_ADMIN') + '_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(FE), { timeout: 30000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    await page.waitForTimeout(3000);
    const url = (mode) => `${FE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=LNK&mode=${mode}&goods=${goods}&method=${method}`;
    await page.goto(url('edit'), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);
    await page.screenshot({ path: path.join(OUT, 'ui-1-edit-' + TAG + '.png'), fullPage: true });
    // liệt kê ô nhập trong bảng chi tiết hàng hoá
    const info = await page.evaluate(() => Array.from(document.querySelectorAll('table th')).map((t) => t.textContent.trim()).filter(Boolean));
    log.push({ kind: 'headers', headers: info });
    const inputs = await page.evaluate(() => Array.from(document.querySelectorAll('table tbody tr:first-child input, table tbody tr:first-child textarea')).map((i) => ({ tag: i.tagName, type: i.type, ph: i.placeholder, ro: i.readOnly, dis: i.disabled, val: i.value, aria: i.getAttribute('aria-label') })));
    log.push({ kind: 'row1-inputs', inputs });
    // Nhập Ghi chú dòng hàng đầu → Lưu → mở lại chế độ Xem
    const noteInput = page.locator('input[aria-label="Ghi chú"]').first();
    await noteInput.fill(note === '-' ? '' : note);
    await noteInput.blur();
    log.push({ kind: 'step', step: 'đã nhập Ghi chú', value: await noteInput.inputValue() });
    await page.screenshot({ path: path.join(OUT, 'ui-2-typed-' + TAG + '.png'), fullPage: true });
    await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click();
    await page.waitForTimeout(5000);
    await page.screenshot({ path: path.join(OUT, 'ui-3-saved-' + TAG + '.png'), fullPage: true });
    await page.goto(url('view'), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);
    await page.screenshot({ path: path.join(OUT, 'ui-4-view-' + TAG + '.png'), fullPage: true });
    const cells = await page.evaluate(() => Array.from(document.querySelectorAll('table tbody tr:first-child td')).map((t) => t.textContent.trim()));
    log.push({ kind: 'view-row1-cells', cells });
    console.log('view row1 cells:', JSON.stringify(cells));
    fs.writeFileSync(path.join(OUT, 'log-ui-' + TAG + '.json'), JSON.stringify(log, null, 2), 'utf8');
    console.log('headers:', JSON.stringify(info));
    console.log('row1 inputs:', JSON.stringify(inputs));
  } finally { await browser.close(); }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });

