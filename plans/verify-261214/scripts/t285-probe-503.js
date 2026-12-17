'use strict';
/* T-285: mở cây QĐ 37367 trên FE local, in request lỗi (>=400) và định nghĩa quy trình (bpm/flow-definition). Chỉ GET, chặn ghi. */
const os = require('os');
const path = require('path');
const PW = 'C:/Users/thuongtd6/AppData/Local/npm-cache/_npx/70c625cde90c18a8/node_modules/playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const STATE = path.join(os.tmpdir(), 't285-state-DEV_ACC_LUONG_QLH_CC3.json');
(async () => {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ storageState: STATE });
  await ctx.route('**/*', (r) => (['GET', 'OPTIONS'].includes(r.request().method()) || /search|field-options|token|grid-rows|list/.test(r.request().url()) ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  page.on('response', async (res) => {
    const u = res.url();
    if (res.status() >= 400 || /bpm|flow-def/i.test(u)) {
      let b = ''; try { b = (await res.text()).slice(0, 300); } catch (_) { /* */ }
      console.log(res.status(), res.request().method(), u.replace(/^https?:\/\/[^/]+/, ''), '|', b.replace(/\s+/g, ' '));
    }
  });
  await page.goto('http://localhost:4400/document-dynamic/menu/NHAP_HANG_QT/37367?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_CLKK_DK', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  await browser.close();
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
