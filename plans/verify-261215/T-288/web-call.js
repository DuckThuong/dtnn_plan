#!/usr/bin/env node
/*
 * Đăng nhập web DEV (SSO Keycloak, Chrome headless) bằng tài khoản <PREFIX>_USER/<PREFIX>_PASSWORD rồi gọi API bằng
 * Bearer của web (token admin-cli THIẾU sub/preferred_username ⇒ BE coi như không có người dùng). KHÔNG in token / mật khẩu.
 *   node web-call.js <PREFIX> <steps.json> <outFile>
 *   steps.json = [{ "method":"GET", "path":"/config-engine/api/...", "body":{...}|undefined, "name":"..." }, ...]
 */
'use strict';
const fs = require('fs');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://10.15.24.72:8095';
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => {
  const line = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(n + '='));
  if (!line) throw new Error('thiếu ' + n);
  return line.slice(n.length + 1).trim();
};

async function getToken(prefix) {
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
    await page.locator('input[name=username], #username').first().fill(env(prefix + '_USER'));
    await page.locator('input[name=password], #password').first().fill(env(prefix + '_PASSWORD'));
    await Promise.all([
      page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 30000 }),
      page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
    ]);
    for (let i = 0; i < 30 && !captured; i++) await page.waitForTimeout(500);
    if (!captured) throw new Error('không bắt được Bearer sau đăng nhập');
    return captured;
  } finally {
    await browser.close();
  }
}

(async () => {
  const [prefix, stepsFile, outFile] = process.argv.slice(2);
  const steps = JSON.parse(fs.readFileSync(stepsFile, 'utf8'));
  const t = await getToken(prefix);
  const c = JSON.parse(Buffer.from(t.split('.')[1], 'base64url').toString('utf8'));
  const out = [`# ${new Date().toISOString()} đăng nhập web ${prefix}_USER: azp=${c.azp} preferred_username=${c.preferred_username} sub=${c.sub ? 'có' : 'THIẾU'}`];
  for (const s of steps) {
    const r = await fetch(WEB + s.path, {
      method: s.method,
      headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', 'Accept-Language': 'vi' },
      body: s.body === undefined ? undefined : JSON.stringify(s.body),
    });
    const text = await r.text();
    const line = `## ${new Date().toISOString()} [${s.name || ''}] ${s.method} ${s.path} -> HTTP ${r.status}` + (s.body ? `\nBODY: ${JSON.stringify(s.body)}` : '');
    console.log(line);
    console.log(text.slice(0, s.max || 1500));
    out.push(line, text);
    if (s.stopOnError && r.status >= 300) break;
  }
  if (outFile) fs.writeFileSync(outFile, out.join('\n') + '\n', 'utf8');
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
