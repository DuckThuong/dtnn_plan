'use strict';
// Chỉ đọc (FE local :4400 -> DEV): chặn mọi request ghi (trừ Keycloak). Mật khẩu chỉ đọc trong bộ nhớ.
const fs = require('fs'), path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://localhost:4400';
const SECRETS = path.join(process.env.AAT_PHONG_DIR, 'phong', 'bi-mat.env');
const env = (n) => fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(n + '=')).slice(n.length + 1).trim();
async function open(UK) {
  const { chromium } = require(PW);
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await b.newContext({ viewport: { width: 1700, height: 1000 } });
  const page = await ctx.newPage();
  const blocked = [];
  await page.route('**/*', async (route) => {
    const r = route.request(); const u = r.url();
    if (!['GET', 'HEAD', 'OPTIONS'].includes(r.method()) && !/\/(search|list|page|tree|route|query)(\?|\/|$)/i.test(u) && !/\/protocol\/openid-connect\/|\/login-actions\/|:7080\//.test(u)) { blocked.push(r.method() + ' ' + u.replace(BASE, '')); return route.abort(); }
    return route.continue();
  });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(3000); }
  }
  UK = UK || 'DTNN_ADMIN';
  const q = process.env.ACC_PFX || ''; if (q) UK = q;
  await page.locator('input[name=username], #username').first().fill(env(UK + '_USER'));
  await page.locator('input[name=password], #password').first().fill(env(UK + '_PASSWORD'));
  await Promise.all([page.waitForURL((u) => u.toString().startsWith(BASE), { timeout: 40000 }), page.locator('input[type=submit], button[type=submit], #kc-login').first().click()]);
  await page.waitForTimeout(3000);
  return { b, page, blocked, BASE };
}
module.exports = { open, BASE };
