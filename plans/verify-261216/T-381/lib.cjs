'use strict';
// T-381 / PM-2543 B2b — tiện ích dùng chung cho E2E LNK. KHÔNG in / ghi mật khẩu, token.
const fs = require('fs');
const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FES = { dev: 'http://10.15.24.72:8095', local: 'http://localhost:4400' };
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const env = (n) => { const l = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).find((x) => x.startsWith(n + '=')); if (!l) throw new Error('thiếu ' + n); return l.slice(n.length + 1).trim(); };

async function open(envName, acc = 'DTNN_ADMIN') {
  const FE = FES[envName];
  if (!FE) throw new Error('env phải là dev|local');
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1700, height: 1000 } });
  const page = await ctx.newPage();
  const log = [];
  const push = (o) => log.push({ t: new Date().toISOString(), ...o });
  page.on('request', (r) => {
    const u = r.url();
    if (u.includes('/config-engine/api/business-minutes') && ['PUT', 'POST'].includes(r.method()) && !/render/.test(u)) {
      let body = r.postData() || '';
      try {
        const j = JSON.parse(body);
        body = { docHeaderId: j.docHeaderId, attrs_CONTRACT_NO: j.attrs && j.attrs.CONTRACT_NO, GOODS: j.gridAttrs && j.gridAttrs.GOODS };
      } catch (_) { body = String(body).slice(0, 500); }
      push({ kind: 'request', method: r.method(), url: u.replace(FE, ''), body });
    }
  });
  page.on('response', async (r) => {
    const u = r.url();
    if (/business-minutes\/(update|create|save)/.test(u) && r.request().method() !== 'OPTIONS') {
      let b = null;
      try { const j = await r.json(); b = { code: j.code, message: j.message, id: j.data && (j.data.docHeaderId || j.data.id), docNo: j.data && j.data.docNo }; } catch (_) { /* */ }
      push({ kind: 'response', status: r.status(), url: u.replace(FE, ''), body: b });
    }
  });
  await page.goto(FE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForURL((u) => /\/realms\//.test(u.toString()) || u.toString().startsWith(FE + '/') , { timeout: 60000 }).catch(() => {});
  await page.waitForSelector('input[name=username], #username', { timeout: 60000 });
  await page.locator('input[name=username], #username').first().fill(env(acc + '_USER'));
  await page.locator('input[name=password], #password').first().fill(env(acc + '_PASSWORD'));
  await Promise.all([
    page.waitForURL((u) => u.toString().startsWith(FE), { timeout: 40000 }),
    page.locator('input[type=submit], button[type=submit], #kc-login').first().click(),
  ]);
  await page.waitForTimeout(3500);
  return { browser, ctx, page, FE, log, push };
}
module.exports = { open, FES, env };
