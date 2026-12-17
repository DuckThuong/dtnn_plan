'use strict';
// Dò màn TẠO LNK (không bấm Lưu). node explore-create.cjs <dev|local> <treeRoot> [goods=LT] [method=NHAP_DCNB]
const { open } = require('./lib.cjs');
const path = require('path');
(async () => {
  const [envName, root, goods = 'LT', method = 'NHAP_DCNB'] = process.argv.slice(2);
  const { browser, page, FE } = await open(envName);
  try {
    await page.goto(`${FE}/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=${goods}&method=${method}&treeRoot=${root}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(8000);
    await page.screenshot({ path: path.join(__dirname, `explore-create-${envName}.png`), fullPage: true });
    const labels = await page.evaluate(() => Array.from(document.querySelectorAll('label')).map((l) => l.textContent.trim().replace(/\s+/g, ' ')).filter(Boolean));
    const buttons = await page.evaluate(() => Array.from(document.querySelectorAll('button')).map((b) => b.textContent.trim().replace(/\s+/g, ' ')).filter(Boolean));
    console.log(JSON.stringify({ url: page.url().replace(FE, ''), labels, buttons }, null, 1));
  } finally { await browser.close(); }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
