'use strict';
// Trình duyệt giữ phiên: node cdp.cjs start <ENV_PREFIX> <port> ; script khác dùng attach(port)
const fs = require('fs'), path = require('path'), cp = require('child_process');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://localhost:4400';
const OUT = path.join(__dirname, 'anh');
const env = (n) => fs.readFileSync(path.join(process.env.AAT_PHONG_DIR, 'phong', 'bi-mat.env'), 'utf8').split(/\r?\n/).find((l) => l.startsWith(n + '=')).slice(n.length + 1).trim();
async function attach(port) {
  const { chromium } = require(PW);
  const b = await chromium.connectOverCDP('http://127.0.0.1:' + port);
  const ctx = b.contexts()[0];
  const page = ctx.pages()[0] || await ctx.newPage();
  return { b, ctx, page, BASE, OUT };
}
async function start(UK, port) {
  const ud = path.join(process.env.TEMP, 'e2e-b-' + port);
  const p = cp.spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + ud, '--window-size=1700,1000', '--no-first-run', 'about:blank'], { detached: true, stdio: 'ignore' });
  p.unref();
  await new Promise((r) => setTimeout(r, 4000));
  const { b, page } = await attach(port);
  await page.setViewportSize({ width: 1700, height: 1000 });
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
  console.log('OK', page.url());
  await b.close(); // ngắt kết nối CDP, Chrome vẫn chạy
}
module.exports = { attach, BASE, OUT };
if (require.main === module) { start(process.argv[3], process.argv[4]).catch((e) => { console.error('LOI', e.message); process.exit(1); }); }
