'use strict';
// Dò chi tiết màn TẠO LNK: options Số QĐ / Số hợp đồng, lưới GOODS sau Thêm dòng. KHÔNG bấm Lưu.
const { open } = require('./lib.cjs');
const path = require('path');
(async () => {
  const [envName, root, goods = 'LT', method = 'NHAP_DCNB'] = process.argv.slice(2);
  const { browser, page, FE } = await open(envName);
  const out = {};
  page.setDefaultTimeout(8000);
  try {
    await page.goto(`${FE}/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=${goods}&method=${method}&treeRoot=${root}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(8000);
    const selects = page.locator('app-dynamic-document-workspace p-select, p-select');
    out.selectCount = await selects.count();
    out.selects = await page.evaluate(() => Array.from(document.querySelectorAll('p-select')).map((s, i) => {
      const lab = s.closest('div')?.parentElement?.querySelector('label');
      return { i, label: lab ? lab.textContent.trim() : null, text: s.textContent.trim().slice(0, 60) };
    }));
    // mở từng p-select ở đầu form, liệt kê option
    out.options = {};
    for (let i = 0; i < Math.min(out.selectCount, 6); i++) {
      await page.locator('p-select').nth(i).click().catch(() => {});
      await page.waitForTimeout(900);
      out.options[i] = await page.evaluate(() => Array.from(document.querySelectorAll('[role=option], .p-select-option')).map((o) => o.textContent.trim().slice(0, 70)).slice(0, 15));
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
    }
    await page.locator('button', { hasText: /Thêm dòng/ }).first().click();
    await page.waitForTimeout(1500);
    out.th = await page.evaluate(() => Array.from(document.querySelectorAll('table th')).map((t) => t.textContent.trim()).filter(Boolean));
    out.row1 = await page.evaluate(() => Array.from(document.querySelectorAll('table tbody tr:first-child td')).map((t) => {
      const i = t.querySelector('input,textarea,p-select');
      return { text: t.textContent.trim().slice(0, 40), tag: i ? i.tagName : null, aria: i ? i.getAttribute('aria-label') : null, val: i && 'value' in i ? i.value : null };
    }));
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.screenshot({ path: path.join(__dirname, `explore-create2-${envName}.png`), fullPage: true });
    console.log(JSON.stringify(out, null, 1));
  } finally { await browser.close(); }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
