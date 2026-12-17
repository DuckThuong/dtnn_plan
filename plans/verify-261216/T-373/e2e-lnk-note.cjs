'use strict';
/*
 * T-373 / PM-2543 B2a — E2E giao diện LNK Dự thảo: các ca thao tác nhập "Ghi chú" dòng hàng (LINE_NOTE).
 *   node e2e-lnk-note.cjs <env: dev|local> <docHeaderId> <ca> <ghi chú> [goods=LT] [method=NHAP_DCNB]
 * Ca: probe | S1 (gõ + blur + Lưu) | S2 (gõ, bấm Lưu khi con trỏ còn trong ô) | S3 (gõ rồi đổi Hàng hoá cùng dòng + Lưu)
 *     | S4 (chọn Hàng hoá rồi gõ ghi chú + Lưu) | S5 (gõ, Tab sang ô khác + Lưu) | S6 (gõ rồi xoá trắng + Lưu)
 * Ghi log request PUT/POST (gridAttrs.GOODS) + render sau Lưu ra log-<env>-<ca>.json. KHÔNG in mật khẩu / token.
 */
const fs = require('fs');
const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FES = { dev: 'http://10.15.24.72:8095', local: 'http://localhost:4400' };
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => { const l = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((x) => x.startsWith(n + '=')); if (!l) throw new Error('thiếu ' + n); return l.slice(n.length + 1).trim(); };
const OUT = __dirname;

(async () => {
  const [envName, id, scen, note = '', goods = 'LT', method = 'NHAP_DCNB'] = process.argv.slice(2);
  const FE = FES[envName];
  if (!FE) throw new Error('env phải là dev|local');
  const TAG = envName + '-' + scen;
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const log = [];
  const push = (o) => log.push({ t: new Date().toISOString(), ...o });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1700, height: 1000 } });
    const page = await ctx.newPage();
    page.on('request', (r) => {
      if (r.url().includes('/config-engine/api/business-minutes') && ['PUT', 'POST'].includes(r.method()) && /update|create/.test(r.url())) {
        let body = r.postData() || '';
        try { const j = JSON.parse(body); body = { docHeaderId: j.docHeaderId, GOODS: j.gridAttrs && j.gridAttrs.GOODS }; } catch (_) { /* giữ nguyên */ }
        push({ kind: 'request', method: r.method(), url: r.url().replace(FE, ''), body });
      }
    });
    page.on('response', async (r) => {
      const u = r.url();
      if (u.includes('/config-engine/api/business-minutes/render') || /business-minutes\/update/.test(u)) {
        try {
          const j = await r.json();
          const grids = j.data && j.data.grids;
          const g = Array.isArray(grids) ? grids.find((x) => x.gridKey === 'GOODS') : null;
          push({ kind: 'response', status: r.status(), url: u.replace(FE, ''), GOODS_rows: g ? g.rows : (j.data && j.data.gridAttrs && j.data.gridAttrs.GOODS) });
        } catch (_) { /* không phải JSON */ }
      }
    });
    await page.goto(FE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3500);
    await page.locator('input[name=username], #username').first().fill(env('DTNN_ADMIN_USER'));
    await page.locator('input[name=password], #password').first().fill(env('DTNN_ADMIN_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(FE), { timeout: 40000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    await page.waitForTimeout(3500);
    const url = (mode) => `${FE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=LNK&mode=${mode}&goods=${goods}&method=${method}`;
    await page.goto(url('edit'), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(7000);
    await page.screenshot({ path: path.join(OUT, `ui-1-edit-${TAG}.png`), fullPage: true });
    const headers = await page.evaluate(() => Array.from(document.querySelectorAll('table th')).map((t) => t.textContent.trim()).filter(Boolean));
    push({ kind: 'headers', headers });
    const row1 = () => page.evaluate(() => Array.from(document.querySelectorAll('table tbody tr:first-child td')).map((t) => {
      const i = t.querySelector('input,textarea,select,p-select,.p-select,.ng-select');
      return { text: t.textContent.trim().slice(0, 60), tag: i ? i.tagName : null, val: i && 'value' in i ? i.value : null, aria: i ? i.getAttribute('aria-label') : null };
    }));
    push({ kind: 'row1-before', cells: await row1() });
    const noteInput = page.locator('input[aria-label="Ghi chú"]').first();
    const before = await noteInput.inputValue();
    push({ kind: 'step', step: 'Ghi chú trước khi thao tác', value: before });
    if (scen === 'probe') {
      fs.writeFileSync(path.join(OUT, `log-${TAG}.json`), JSON.stringify(log, null, 2), 'utf8');
      console.log(JSON.stringify(log.filter((x) => x.kind !== 'response'), null, 1).slice(0, 4000));
      return;
    }
    const clickSave = async () => { await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(6000); };
    if (scen === 'S1') {
      await noteInput.fill(note); await noteInput.blur();
    } else if (scen === 'S2') {
      await noteInput.fill(note); // KHÔNG blur: click nút Lưu thẳng (blur xảy ra khi mousedown trên nút)
    } else if (scen === 'S3') {
      await noteInput.fill(note); await noteInput.blur();
      // đổi Hàng hoá cùng dòng: mở ô chọn, chọn lựa chọn khác (nếu có) rồi kiểm tra Ghi chú còn không
      const goodsCell = page.locator('table tbody tr:first-child td').first();
      await goodsCell.click(); await page.waitForTimeout(800);
      const opts = page.locator('[role=option], .p-select-option, li.p-select-option, .ng-option');
      const n = await opts.count();
      push({ kind: 'step', step: 'số lựa chọn Hàng hoá', value: n });
      if (n > 1) { await opts.nth(n > 1 ? 1 : 0).click(); await page.waitForTimeout(2500); }
    } else if (scen === 'S4') {
      const goodsCell = page.locator('table tbody tr:first-child td').first();
      await goodsCell.click(); await page.waitForTimeout(800);
      const opts = page.locator('[role=option], .p-select-option, li.p-select-option, .ng-option');
      const n = await opts.count();
      push({ kind: 'step', step: 'số lựa chọn Hàng hoá', value: n });
      if (n > 1) { await opts.nth(1).click(); await page.waitForTimeout(2500); }
      await noteInput.fill(note); await noteInput.blur();
    } else if (scen === 'S5') {
      await noteInput.fill(note); await page.keyboard.press('Tab'); await page.waitForTimeout(500);
    } else if (scen === 'S6') {
      await noteInput.fill(note); await noteInput.blur(); await noteInput.fill(''); await noteInput.blur();
    } else { throw new Error('ca lạ: ' + scen); }
    push({ kind: 'step', step: 'Ghi chú ngay trước khi Lưu', value: await noteInput.inputValue().catch(() => '(mất ô)') });
    await page.screenshot({ path: path.join(OUT, `ui-2-typed-${TAG}.png`), fullPage: true });
    await clickSave();
    await page.screenshot({ path: path.join(OUT, `ui-3-saved-${TAG}.png`), fullPage: true });
    const toast = await page.evaluate(() => Array.from(document.querySelectorAll('.p-toast-message, .toast, [role=alert]')).map((e) => e.textContent.trim().slice(0, 160)));
    push({ kind: 'toast', toast });
    await page.goto(url('view'), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(7000);
    await page.screenshot({ path: path.join(OUT, `ui-4-view-${TAG}.png`), fullPage: true });
    push({ kind: 'view-row1', cells: await page.evaluate(() => Array.from(document.querySelectorAll('table tbody tr:first-child td')).map((t) => t.textContent.trim())) });
    fs.writeFileSync(path.join(OUT, `log-${TAG}.json`), JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify(log.filter((x) => ['request', 'step', 'toast', 'view-row1'].includes(x.kind)), null, 1).slice(0, 5000));
  } finally {
    if (!fs.existsSync(path.join(OUT, `log-${envName}-${scen}.json`))) fs.writeFileSync(path.join(OUT, `log-${envName}-${scen}.json`), JSON.stringify(log, null, 2), 'utf8');
    await browser.close();
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
