'use strict';
// PM-2012 E2E local :4400 (proxy -> BE DEV). CHỈ MỞ FORM: chặn mọi POST/PUT/DELETE/PATCH dạng ghi. Không in mật khẩu.
// argv[2] = tên lượt (truoc|sau), argv[3] = URL tương đối, argv[4] = tệp patch JSON (tuỳ chọn, chỉ lượt "sau")
const fs = require('fs'), path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://10.15.24.72:8095';
const SECRETS = path.join(process.env.AAT_PHONG_DIR, 'phong', 'bi-mat.env');
const env = (n) => fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(n + '=')).slice(n.length + 1).trim();
const OUT = path.join(__dirname,'anh','bosung'); fs.mkdirSync(OUT,{recursive:true});
const [, , TAG, REL, PATCH] = process.argv;
const patch = PATCH ? require(path.resolve(PATCH)) : null;
(async () => {
  const { chromium } = require(PW);
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await b.newContext({ viewport: { width: 1700, height: 1000 } });
  const page = await ctx.newPage();
  const blocked = [], log = [];
  await page.route('**/*', async (route) => {
    const r = route.request(); const u = r.url();
    if (!['GET', 'HEAD', 'OPTIONS'].includes(r.method()) && !u.includes('/protocol/openid-connect/')
        && /(create|update|delete|save|send|submit|approve|draft)/i.test(u)) { blocked.push(r.method() + ' ' + u); return route.abort(); }
    if (patch) { const h = await patch.handle(route, r); if (h) return; }
    return route.continue();
  });
  page.on('response', async (res) => {
    const u = res.url();
    if (!/\/api\//.test(u) || /\.(js|css|png|svg|woff)/.test(u)) return;
    try { const t = await res.text(); if (/UNIT_PRICE|TRANSFER_PRICE/.test(t) || /option|source/i.test(u)) log.push({ m: res.request().method(), u: u.replace(BASE, ''), s: res.status(), body: res.request().postData() || null, len: t.length, snip: t.slice(0, 1500) }); } catch (_) {}
  });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /Đăng nhập|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(3000); }
  }
  const UK = process.env.UK || 'DTNN_TEST';
  await page.locator('input[name=username], #username').first().fill(env(UK + '_USER' + (UK === 'DTNN_TEST' ? '_1' : '')));
  await page.locator('input[name=password], #password').first().fill(env(UK + '_PASSWORD' + (UK === 'DTNN_TEST' ? '_1' : '')));
  await Promise.all([page.waitForURL((u) => u.toString().startsWith(BASE), { timeout: 40000 }), page.locator('input[type=submit], button[type=submit], #kc-login').first().click()]);
  await page.waitForTimeout(3000);
  await page.goto(BASE + REL, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(8000);
  if (process.env.ACT) { await eval(process.env.ACT); await page.waitForTimeout(6000); }
  if (process.env.ACTF) { await require(path.resolve(process.env.ACTF))(page); await page.waitForTimeout(6000); }
  await page.screenshot({ path: path.join(OUT, TAG + '-form.png'), fullPage: true });
  const grid = await page.evaluate(() => {
    const th = [...document.querySelectorAll('th')]; const h = th.find((e) => /Thành tiền/i.test(e.innerText));
    if (!h) return null; const tbl = h.closest('table'); h.scrollIntoView({ block: 'center' });
    return { heads: [...tbl.querySelectorAll('thead th')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()),
      rows: [...tbl.querySelectorAll('tbody tr')].map((r) => [...r.children].map((c) => (c.querySelector('input') ? c.querySelector('input').value : c.innerText).replace(/\s+/g, ' ').trim())) };
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, TAG + '-luoi.png') });
  fs.writeFileSync(path.join(OUT, TAG + '-net.json'), JSON.stringify(log, null, 1));
  console.log('URL', page.url().replace(BASE, ''));
  console.log('GRID', JSON.stringify(grid));
  console.log('blocked writes:', blocked.length, blocked.join(' ; '));
  await b.close();
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
