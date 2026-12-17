'use strict';
/*
 * PM-2013 T-204 — mở màn DEV bằng tài khoản quản trị, CHỈ ĐỌC.
 * Chặn mọi request ghi (PUT/PATCH/DELETE, POST có /create|/update|/delete|/save|/submit|/approve|/sign|/cancel|/finish).
 * Không in / ghi mật khẩu. Dùng: node admin-view.js <steps.js> <outDir>
 *   steps.js export async function (page, ctx) — tự chụp ảnh / in thông tin.
 */
const fs = require('fs');
const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://10.15.24.72:8095';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
function env(n) {
  const l = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((x) => x.startsWith(n + '='));
  if (!l) throw new Error('thiếu ' + n); return l.slice(n.length + 1).trim();
}
const WRITE_RE = /\/(create|update|delete|save|submit|approve|reject|sign|cancel|finish|send|import|upload|refresh-cache)(\b|\/|\?|$)/i;

(async () => {
  const [stepsFile, outDir] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const steps = require(path.resolve(stepsFile));
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const blocked = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
    const page = await ctx.newPage();
    let loggedIn = false;
    await page.route('**/*', (route) => {
      const r = route.request(); const m = r.method(); const u = r.url();
      const isKc = /\/realms\//.test(u) || /keycloak|sso/i.test(new URL(u).host);
      if (loggedIn && !isKc && (['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && WRITE_RE.test(new URL(u).pathname)))) {
        blocked.push(m + ' ' + u); return route.abort();
      }
      return route.continue();
    });
    await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2500);
    if (!(await page.locator('input[name=username], #username').count())) {
      const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
      if (await btn.count()) { await btn.click(); await page.waitForTimeout(2500); }
    }
    await page.locator('input[name=username], #username').first().fill(env('DTNN_ADMIN_USER'));
    await page.locator('input[name=password], #password').first().fill(env('DTNN_ADMIN_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 30000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    loggedIn = true;
    await page.waitForTimeout(3000);
    console.log('Đăng nhập xong, URL: ' + page.url().replace(/[?#].*$/, ''));
    await steps(page, { WEB, outDir, log: console.log });
  } catch (e) {
    console.error('LỖI: ' + e.message.split('\n')[0]);
    process.exitCode = 1;
  } finally {
    console.log('Request ghi đã chặn: ' + blocked.length);
    blocked.forEach((b) => console.log('  CHẶN ' + b));
    await browser.close();
  }
})();
