'use strict';
/* Dùng chung cho các script verify 14/12: đăng nhập DEV bằng Chrome riêng, chặn mọi request ghi. Không in/ghi mật khẩu, token. */
const fs = require('fs');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://10.15.24.72:8095';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');

function env(name) {
  const line = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(name + '='));
  if (!line) throw new Error('thiếu ' + name);
  return line.slice(name.length + 1).trim();
}

/** Mở trình duyệt riêng, gắn chặn ghi, đăng nhập bằng cặp khoá <prefix>_USER/_PASSWORD. */
async function open(prefix, { headless = true, viewport = { width: 1600, height: 950 } } = {}) {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless });
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const blocked = [];
  const state = { token: null };
  // Chặn ở mức context để tab mở thêm (F5 / mở lại link ở tab mới) cũng bị chặn ghi
  await context.route('**/*', (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    if (['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && /(save|create|update|submit|approve|reject|delete|sign|start|finish|import|upload|cancel)/i.test(u) && !/(field-options\/batch|search|export|render|preview|download|template)/i.test(u))) {
      blocked.push(m + ' ' + u);
      return r.abort();
    }
    return r.continue();
  });
  page.on('request', (req) => {
    const h = req.headers().authorization;
    if (h && /^Bearer eyJ/.test(h) && req.url().startsWith(WEB)) state.token = h.slice(7);
  });
  await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(2500); }
  }
  await page.locator('input[name=username], #username').first().fill(env(prefix + '_USER'));
  await page.locator('input[name=password], #password').first().fill(env(prefix + '_PASSWORD'));
  await Promise.all([
    page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 30000 }),
    page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
  ]);
  for (let i = 0; i < 30 && !state.token; i++) await page.waitForTimeout(500);
  async function api(p) {
    const r = await fetch(WEB + p, { headers: { Authorization: 'Bearer ' + state.token } });
    return { status: r.status, json: await r.json().catch(() => null) };
  }
  return { browser, context, page, blocked, state, api };
}

module.exports = { open, WEB, env };
