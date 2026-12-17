'use strict';
/*
 * Chạy một chuỗi bước trên DEV (chỉ đọc, chặn ghi trong common.js). node steps.js <steps.json> <thư-mục-ra> [khoá tài khoản]
 * Bước: {goto:path} | {click:text, within?:css, exact?:bool, nth?:n (âm = đếm từ cuối), role?} | {css:selector, nth?} | {wait:ms}
 *       {reload:true} | {shot:name} | {dump:name} | {url:label} | {buttons:label} | {newtab:label} (mở URL hiện tại ở tab mới)
 */
const fs = require('fs');
const path = require('path');
const { open, WEB } = require('./common');

(async () => {
  const [stepsFile, outDir, acc] = process.argv.slice(2);
  const steps = JSON.parse(fs.readFileSync(stepsFile, 'utf8').replace(/^﻿/, ''));
  fs.mkdirSync(outDir, { recursive: true });
  const log = [];
  const say = (m) => { console.log(m); log.push(m); };
  const s = await open(acc || 'DEV_ACC_LUONG_CHICUC3');
  let page = s.page;
  try {
    for (const st of steps) {
      if (st.goto) { await page.goto(WEB + st.goto, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(st.after ?? 8000); say('GOTO ' + st.goto); }
      else if (st.click) {
        let loc = st.within ? page.locator(st.within) : page;
        loc = st.role ? loc.getByRole(st.role, { name: st.click, exact: !!st.exact }) : loc.getByText(st.click, { exact: !!st.exact });
        const n = await loc.count();
        if (!n) { say('KHÔNG THẤY để bấm: ' + st.click); if (st.required !== false) break; else continue; }
        const idx = (st.nth ?? 0) < 0 ? n + st.nth : (st.nth ?? 0);
        await loc.nth(idx).click();
        await page.waitForTimeout(st.after ?? 5000);
        say('CLICK "' + st.click + '" (' + n + ' khớp, bấm #' + idx + ')');
      }
      else if (st.css) { const loc = page.locator(st.css); const n = await loc.count(); if (!n) { say('KHÔNG THẤY css ' + st.css); break; } const idx = (st.nth ?? 0) < 0 ? n + st.nth : (st.nth ?? 0); await loc.nth(idx).click(); await page.waitForTimeout(st.after ?? 5000); say('CLICK css ' + st.css + ' #' + idx); }
      else if (st.expand) {
        const tree = page.locator('cdtnn-process-tree-panel');
        if (!(await tree.getByText(st.target).count())) { await tree.getByText(st.expand, { exact: true }).first().click(); await page.waitForTimeout(3000); say('EXPAND ' + st.expand); }
        else say('ĐÃ MỞ SẴN ' + st.expand);
      }
      else if (st.wait) await page.waitForTimeout(st.wait);
      else if (st.reload) { await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(st.after ?? 10000); say('F5'); }
      else if (st.shot) { await page.screenshot({ path: path.join(outDir, st.shot + '.png'), fullPage: !!st.full }); say('SHOT ' + st.shot); }
      else if (st.dump) { const t = await page.evaluate(() => document.body.innerText); fs.writeFileSync(path.join(outDir, st.dump + '.txt'), 'URL: ' + decodeURIComponent(page.url()) + '\n\n' + t, 'utf8'); say('DUMP ' + st.dump); }
      else if (st.html) { const h = await page.locator(st.html).evaluateAll((els) => els.map((e) => e.outerHTML.slice(0, 3000))); fs.writeFileSync(path.join(outDir, (st.name || 'html') + '.html'), h.join('\n\n----\n\n'), 'utf8'); say('HTML ' + st.html + ' n=' + h.length); }
      else if (st.url) { say('URL[' + st.url + '] ' + decodeURIComponent(page.url())); }
      else if (st.buttons) {
        const b = await page.evaluate(() => [...document.querySelectorAll('button, a.p-button, [role=button]')]
          .filter((e) => e.offsetParent !== null && !e.closest('cdtnn-process-tree-panel, aside, nav, header'))
          .map((e) => (e.innerText || e.getAttribute('aria-label') || e.title || '').trim().replace(/\s+/g, ' ') + (e.disabled || e.getAttribute('aria-disabled') === 'true' ? ' (disabled)' : ''))
          .filter((t) => t && !/^\(disabled\)$/.test(t)));
        say('BUTTONS[' + st.buttons + '] ' + JSON.stringify(b));
      }
      else if (st.newtab) {
        const u = page.url();
        const p2 = await s.context.newPage();
        await p2.goto(u, { waitUntil: 'domcontentloaded' }); await p2.waitForTimeout(st.after ?? 10000);
        page = p2; say('NEWTAB[' + st.newtab + '] ' + decodeURIComponent(u));
      }
    }
  } catch (e) { say('LỖI ' + e.message); }
  finally {
    say('BLOCKED ' + JSON.stringify(s.blocked));
    fs.writeFileSync(path.join(outDir, 'log.txt'), log.join('\n'), 'utf8');
    await s.browser.close();
  }
})();
