'use strict';
/* T-285: đăng nhập SSO THẬT vào FE local :4400 (Keycloak DEV) bằng tài khoản <prefix>_USER/_PASSWORD trong bi-mat.env,
 * lưu storageState ra %TEMP% (KHÔNG nằm trong thư mục bằng chứng). Không in token / mật khẩu.
 * Dùng: node t285-ui-login.js [DEV_ACC_LUONG_QLH_CC3] */
const os = require('os');
const path = require('path');
const { env } = require('./common.js');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FE = 'http://localhost:4400';
const prefix = process.argv[2] || 'DEV_ACC_LUONG_QLH_CC3';
const STATE = path.join(os.tmpdir(), 't285-state-' + prefix + '.json');

(async () => {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 950 } });
  const page = await ctx.newPage();
  let sub = null;
  page.on('request', (req) => {
    const h = req.headers().authorization;
    if (!sub && h && /^Bearer eyJ/.test(h)) {
      try {
        const c = JSON.parse(Buffer.from(h.slice(7).split('.')[1], 'base64url').toString());
        sub = { hasSub: !!c.sub, user: c.preferred_username, azp: c.azp };
      } catch (_) { /* bỏ qua */ }
    }
  });
  try {
    await page.goto(FE + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    if (!(await page.locator('input[name=username], #username').count())) {
      const b = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
      if (await b.count()) { await b.click(); await page.waitForTimeout(3000); }
    }
    await page.waitForSelector('input[name=username], #username', { timeout: 90000 });
    await page.locator('input[name=username], #username').first().fill(env(prefix + '_USER'));
    await page.locator('input[name=password], #password').first().fill(env(prefix + '_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(FE), { timeout: 60000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    await page.waitForTimeout(8000);
    await ctx.storageState({ path: STATE });
    console.log('Đăng nhập xong:', page.url().slice(0, 80), '| token:', JSON.stringify(sub), '| state:', STATE);
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
