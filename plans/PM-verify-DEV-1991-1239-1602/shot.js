'use strict';
// Chá»¥p mÃ n DEV CHá»ˆ Äá»ŒC: cháº·n má»i POST/PUT/DELETE/PATCH (trá»« token Keycloak). KhÃ´ng in máº­t kháº©u.
const fs = require('fs'), path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WEB = 'http://10.15.24.72:8095';
const SECRETS = path.join(process.env.APPDATA, 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((l) => l.startsWith(n + '=')).slice(n.length + 1).trim();
const OUT = __dirname;
const targets = JSON.parse(fs.readFileSync(process.argv[2], 'utf8').replace(/^ï»¿/, '')); // [{name,url}]
(async () => {
  const { chromium } = require(PW);
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  const page = await ctx.newPage();
  const blocked = [];
  await page.route('**/*', (route) => {
    const r = route.request(); const u = r.url();
    if (!['GET', 'HEAD', 'OPTIONS'].includes(r.method()) && !u.includes('/protocol/openid-connect/')) {
      // cho phÃ©p cÃ¡c POST dáº¡ng truy váº¥n (search/list) â€” chá»‰ cháº·n create/update/delete/save/send
      if (/(create|update|delete|save|send|submit|approve|draft)/i.test(u)) { blocked.push(r.method() + ' ' + u); return route.abort(); }
    }
    return route.continue();
  });
  page.on('response', async (res) => { try { const u = res.url(); if (/37039|37511/.test(u) && res.request().method()==='GET') { const t = await res.text(); const m = t.match(/\"(readOnly|readonly|canEdit|canSend|canDelete|allowedActions|actions|finished)\"\s*:\s*[^,}]{0,80}/gi); console.log('API', u.replace(WEB,''), res.status(), JSON.stringify(m||[]).slice(0,400)); } } catch(_){} });
  await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  if (!(await page.locator('input[name=username], #username').count())) {
    const btn = page.locator('button, a').filter({ hasText: /ÄÄƒng nháº­p|SSO|Login/i }).first();
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(2500); }
  }
  await page.locator('input[name=username], #username').first().fill(env((process.env.UK||'DTNN_ADMIN')+'_USER'));
  await page.locator('input[name=password], #password').first().fill(env((process.env.UK||'DTNN_ADMIN')+'_PASSWORD'));
  await Promise.all([page.waitForURL((u) => u.toString().startsWith(WEB), { timeout: 30000 }), page.locator('input[type=submit], button[type=submit], #kc-login').first().click()]);
  await page.waitForTimeout(3000);
  for (const t of targets) {
    await page.goto(t.url, { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(4000);
    await page.screenshot({ path: path.join(OUT, (process.env.UK?process.env.UK+'-':'')+t.name + '.png'), fullPage: false });
    const hdr = await page.evaluate(() => { const hs=[...document.querySelectorAll('th')].map(e=>e.innerText.replace(/\s+/g,' ').trim()).filter(s=>/giá|Thành tiền|Số lượng thực/i.test(s)); const el=[...document.querySelectorAll('th')].find(e=>/Đơn giá|Thành tiền/.test(e.innerText)); if(el) el.scrollIntoView({block:'center'}); return hs; }); const rows = await page.evaluate(() => { const th=[...document.querySelectorAll('th')]; const h=th.find(e=>/Thành tiền/.test(e.innerText)); const tbl=h.closest('table'); const heads=[...tbl.querySelectorAll('thead th')].map(e=>e.innerText.trim()); return [heads, [...tbl.querySelectorAll('tbody tr')].map(r=>[...r.children].map(c=>(c.querySelector('input')?c.querySelector('input').value:c.innerText).trim()))]; }); console.log('ROWS', JSON.stringify(rows)); console.log('HEADERS', JSON.stringify(hdr)); await page.waitForTimeout(800); await page.screenshot({ path: path.join(OUT, 'luoi-' + t.name + '.png') }); await page.evaluate(() => { document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) e.scrollTop = e.scrollHeight; }); }); await page.waitForTimeout(1000); await page.screenshot({ path: path.join(OUT, (process.env.UK?process.env.UK+'-':'')+t.name + '-cuoi.png') }); const btns = await page.locator('main button, [class*=footer] button, [class*=action] button, [class*=toolbar] button').allInnerTexts();
    console.log(t.name, '| URL:', page.url(), '| buttons:', JSON.stringify(btns.map((s) => s.trim()).filter(Boolean)));
  }
  console.log('blocked writes:', blocked.length, blocked.join(' ; '));
  await b.close();
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });





