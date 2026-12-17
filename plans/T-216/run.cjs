'use strict';
// T-216 helper: đăng nhập (UK = tiền tố biến trong bi-mat.env), chạy tệp bước ACTF(page, helpers). Không in mật khẩu.
const fs = require('fs'), path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://localhost:4400';
const SECRETS = [path.join(process.env.AAT_PHONG_DIR, 'team-SL-DEV-GROUP-2', 'bi-mat.env'), path.join(process.env.AAT_PHONG_DIR, 'phong', 'bi-mat.env')];
const env = (n) => { for (const f of SECRETS) { try { const l = fs.readFileSync(f, 'utf8').split(/\r?\n/).find((x) => x.startsWith(n + '=')); if (l) return l.slice(n.length + 1).trim(); } catch (e) {} } throw new Error('thieu ' + n); };
(async () => {
  const { chromium } = require(PW);
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await b.newContext({ viewport: { width: 1700, height: 1000 } });
  const page = await ctx.newPage();
  const writes = [];
  page.on('request', (r) => { if (!['GET','HEAD','OPTIONS'].includes(r.method()) && !r.url().includes('openid-connect') && !r.url().includes(':7080') && !r.url().includes('field-options')) writes.push(r.method() + ' ' + r.url().replace(BASE, '') + ' ' + (r.postData() || '').slice(0, 300)); });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(3000); }
  }
  const UK = process.env.UK;
  await page.locator('input[name=username], #username').first().fill(env(UK + '_USER'));
  await page.locator('input[name=password], #password').first().fill(env(UK + '_PASSWORD'));
  await Promise.all([page.waitForURL((u) => u.toString().startsWith(BASE), { timeout: 40000 }), page.locator('input[type=submit], button[type=submit], #kc-login').first().click()]);
  await page.waitForTimeout(3000);
  const out = path.resolve(process.env.OUT || 'plans/T-216/anh');
  fs.mkdirSync(out, { recursive: true });
  const shot = async (n) => page.screenshot({ path: path.join(out, n + '.png'), fullPage: false });
  try { await require(path.resolve(process.env.ACTF))(page, { shot, BASE, out, writes, env: undefined }); } catch (e) { console.error('LOI', e.message); }
  console.log('WRITES', JSON.stringify(writes, null, 1));
  await b.close();
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });



