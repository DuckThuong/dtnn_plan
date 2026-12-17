'use strict';
// E2E-261211 nhóm C — FE local :4400 (BE DEV). Mật khẩu chỉ đọc trong bộ nhớ, không in/ghi.
const fs = require('fs'), path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://localhost:4400';
const SECRETS = path.join(process.env.AAT_PHONG_DIR, 'phong', 'bi-mat.env');
const env = (n) => fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(n + '=')).slice(n.length + 1).trim();
const OUT = path.join(__dirname, 'anh');
async function open(UK) {
  const { chromium } = require(PW);
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await b.newContext({ viewport: { width: 1700, height: 1000 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const reqs = [];
  page.on('request', (r) => { if (!['GET', 'HEAD', 'OPTIONS'].includes(r.method())) reqs.push(r.method() + ' ' + r.url().replace(/^https?:\/\/[^/]+/, '').split('?')[0]); });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(3000); }
  }
  await page.locator('input[name=username], #username').first().fill(env(UK + '_USER'));
  await page.locator('input[name=password], #password').first().fill(env(UK + '_PASSWORD'));
  await Promise.all([page.waitForURL((u) => u.toString().startsWith(BASE), { timeout: 40000 }), page.locator('input[type=submit], button[type=submit], #kc-login').first().click()]);
  await page.waitForTimeout(4000);
  return { b, page, ctx, reqs, BASE, OUT };
}
module.exports = { open, BASE, OUT, env };
