'use strict';
/* T-285: dò giao diện FE local bằng phiên SSO đã lưu (t285-ui-login.js). CHẶN mọi request ghi.
 * Dùng: node t285-ui-probe.js <đường dẫn sau :4400> <tên ảnh> [chữ cần bấm 1] [chữ cần bấm 2] ...
 * Chữ bấm dạng "sel:<css>" thì bấm theo CSS. Ảnh lưu ../T-285/probe/. */
const fs = require('fs');
const os = require('os');
const path = require('path');

const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FE = 'http://localhost:4400';
const STATE = path.join(os.tmpdir(), 't285-state-' + (process.env.ACC || 'DEV_ACC_LUONG_QLH_CC3') + '.json');
const OUT = path.resolve(__dirname, '..', 'T-285', 'probe');
const WRITE_RE = /(save|create|update|submit|approve|reject|delete|sign|start|finish|import|upload|cancel)/i;
const ALLOW_RE = /(field-options|search|export|render|preview|download|template|token|openid|realms|grid-rows|list|page|find)/i;

(async () => {
  const [, , url, name, ...clicks] = process.argv;
  fs.mkdirSync(OUT, { recursive: true });
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1700, height: 1000 }, storageState: STATE });
  const blocked = [];
  await ctx.route('**/*', (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    if (['PUT', 'PATCH', 'DELETE'].includes(m) || (m === 'POST' && WRITE_RE.test(u) && !ALLOW_RE.test(u))) { blocked.push(m + ' ' + u); return r.abort(); }
    return r.continue();
  });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.log('console.error', m.text().slice(0, 200)); });
  try {
    await page.goto(FE + url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
    for (const c of clicks) {
      const loc = c.startsWith('sel:') ? page.locator(c.slice(4)).first() : page.getByText(c, { exact: false }).first();
      console.log('bấm', c, 'count', await loc.count());
      await loc.click({ timeout: 15000 });
      await page.waitForTimeout(6000);
    }
    await page.screenshot({ path: path.join(OUT, name + '.png'), fullPage: true });
    const body = await page.evaluate(() => document.body.innerText);
    fs.writeFileSync(path.join(OUT, name + '.txt'), body, 'utf8');
    console.log('URL', decodeURIComponent(page.url()));
    console.log(body.slice(0, 2500));
  } finally {
    console.log('chặn ghi:', JSON.stringify(blocked));
    await browser.close();
  }
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
