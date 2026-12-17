'use strict';
/* T-308 D2 E2E giao diện (CHỈ ĐỌC — chặn mọi POST/PUT/DELETE trừ row-flags/search): FE local :4400 (proxy config-engine -> BE local :8114),
 * SSO thật tài khoản DTNN_ADMIN. Mở chi tiết các chứng từ, chụp ảnh, đếm nút "Đổi người ký" (data-testid=approved-signer-button),
 * ghi request /config-engine/api. node ui.js <id:type,...> <outDir>. KHÔNG ghi token / mật khẩu. */
const fs = require('fs');
const path = require('path');
const { env } = require('../lib');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://localhost:4400';

(async () => {
  const [docsArg, out] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
  const blocked = [];
  await ctx.route('**/*', (route) => {
    const r = route.request();
    const m = r.method();
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(m) && r.url().includes('/api/')
        && !/row-flags|\/search|\/options|token|openid|protocol|\/tree|sidebar|\/list|query|by-type|lookup/i.test(r.url())) {
      blocked.push(m + ' ' + r.url());
      return route.abort();
    }
    return route.continue();
  });
  const page = await ctx.newPage();
  const net = [];
  page.on('response', (res) => {
    const u = res.url();
    if (u.includes('/config-engine/api/business-minutes')) net.push(`${res.request().method()} ${res.status()} ${u.replace(WEB, '')}`);
  });
  await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(3000); }
  }
  await page.locator('input[name=username], #username').first().fill(env('DTNN_ADMIN_USER'));
  await page.locator('input[name=password], #password').first().fill(env('DTNN_ADMIN_PASSWORD'));
  await Promise.all([
    page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 40000 }),
    page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
  ]);
  await page.waitForTimeout(4000);
  const result = [];
  for (const item of docsArg.split(',')) {
    const [id, type, label] = item.split(':');
    const from = net.length;
    await page.goto(`${WEB}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=${type}&mode=view`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
    const n = await page.locator('[data-testid=approved-signer-button]:visible').count();
    const buttons = (await page.locator('button:visible').allInnerTexts()).map((s) => s.trim()).filter(Boolean);
    const file = `${id}-${type}-${label}.png`;
    await page.screenshot({ path: path.join(out, file), fullPage: false });
    const rec = { id, type, label, doiNguoiKyVisible: n, buttons, file, requests: net.slice(from) };
    result.push(rec);
    console.log(JSON.stringify(rec).slice(0, 1200));
  }
  fs.writeFileSync(path.join(out, 'ui-log.json'), JSON.stringify({ at: new Date().toISOString(), web: WEB, user: 'DTNN_ADMIN_USER (SSO)', blocked, result }, null, 1), 'utf8');
  await browser.close();
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
