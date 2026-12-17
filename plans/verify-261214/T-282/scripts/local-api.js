'use strict';
// node local-api.js <METHOD> <path> [bodyFile|-] [outFile]
// Gọi BE LOCAL (cổng BE_PORT, mặc định 8104) với header màn Quản lý văn bản như FE.
// Tài khoản: ACC=<tiền tố biến trong bi-mat.env của phòng> (vd DEV_ACC_LUONG_CHICUC2) — đăng nhập web DEV bằng Chrome headless
// để lấy token; không in token / mật khẩu ra màn hình hay tệp.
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

async function token(acc) {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    let captured = null;
    page.on('request', (req) => {
      const h = req.headers().authorization;
      if (!captured && h && /^Bearer eyJ/.test(h) && req.url().startsWith(WEB)) captured = h.slice(7);
    });
    await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2500);
    if (!(await page.locator('input[name=username], #username').count())) {
      const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
      if (await btn.count()) { await btn.click(); await page.waitForTimeout(2500); }
    }
    await page.locator('input[name=username], #username').first().fill(env(acc + '_USER'));
    await page.locator('input[name=password], #password').first().fill(env(acc + '_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 30000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    for (let i = 0; i < 20 && !captured; i++) await page.waitForTimeout(500);
    if (!captured) throw new Error('không bắt được token');
    return captured;
  } finally {
    await browser.close();
  }
}

(async () => {
  const [method, p, bodyFile, out] = process.argv.slice(2);
  const acc = process.env.ACC || 'DTNN_ADMIN';
  const t = await token(acc);
  const body = bodyFile && bodyFile !== '-' ? fs.readFileSync(bodyFile, 'utf8') : undefined;
  const url = 'http://localhost:' + (process.env.BE_PORT || '8104') + '/api' + p;
  const r = await fetch(url, {
    method,
    headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', 'X-Doc-Screen': 'DOCUMENT_MANAGEMENT' },
    body,
  });
  const text = await r.text();
  if (out) fs.writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), account: acc, method, url, status: r.status, body: text }, null, 2), 'utf8');
  console.log('HTTP ' + r.status);
  console.log(text.slice(0, 1500));
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
