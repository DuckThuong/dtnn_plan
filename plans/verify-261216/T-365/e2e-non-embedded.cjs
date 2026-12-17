'use strict';
/*
 * T-365 / PM-2550 — E2E giao diện (FE local :4400, API qua proxy DEV): màn QLVB Thêm mới.
 * Đo boundingBox: hàng tiêu đề + nút (form-header-outside) phải nằm TRÊN thanh 4 ô (.document-management-detail__bar), nút căn phải.
 * Bấm thử Đặt lại / Lưu (form trống) để xác nhận nút vẫn hoạt động. KHÔNG in mật khẩu / token.
 *   node e2e-ui.cjs [đường dẫn tương đối, mặc định /document-management/add]
 */
const fs = require('fs');
const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FE = 'http://localhost:4400';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => { const l = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((x) => x.startsWith(n + '=')); if (!l) throw new Error('thiếu ' + n); return l.slice(n.length + 1).trim(); };
const OUT = __dirname;
const ACC = process.env.T365_ACC || 'DTNN_ADMIN';

(async () => {
  const route = process.argv[2] || '/document-management/create';
  const TAG = process.argv[3] || 'create';
  const isCreate = /create/.test(route);
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const result = { route, account: ACC };
  try {
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
    const page = await ctx.newPage();
    await page.goto(FE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    result.urlAfterOpen = page.url().replace(/\?.*$/, '');
    if (!(await page.locator('input[name=username], #username').count())) {
      const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
      if (await btn.count()) { await btn.click(); await page.waitForTimeout(3000); }
    }
    await page.locator('input[name=username], #username').first().fill(env(ACC + '_USER'));
    await page.locator('input[name=password], #password').first().fill(env(ACC + '_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(FE), { timeout: 30000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    await page.waitForTimeout(3000);
    await page.goto(FE + '/document-dynamic/menu/NHAP_HANG_QT/37395?docCode=QDNH&mode=view&goods=LT&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('app-dynamic-document-workspace h1', { timeout: 40000 });
    await page.waitForTimeout(1500);
    result.nonEmbedded = {
      outsideHeader: await page.locator('[data-testid="form-header-outside"]').count(),
      h1InsideWorkspace: await page.locator('app-dynamic-document-workspace h1').count(),
      h1Box: await page.locator('app-dynamic-document-workspace h1').first().boundingBox(),
      buttons: (await page.locator('app-dynamic-document-workspace .sticky button').allTextContents()).map((t) => t.trim()).filter(Boolean),
    };
    await page.screenshot({ path: path.join(OUT, 'ui-3-non-embedded.png') });  } catch (e) {
    try { await (browser.contexts()[0].pages()[0]).screenshot({ path: path.join(OUT, 'ui-error-' + TAG + '.png') }); result.errorUrl = browser.contexts()[0].pages()[0].url().replace(/\?.*/, ''); } catch (_) {}
    result.error = String(e.message || e).slice(0, 400);
  } finally {
    await browser.close();
  }
  fs.writeFileSync(path.join(OUT, 'log-ui-non-embedded.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
})();
