'use strict';
const { open, OUT } = require('./lib.cjs');
const path = require('path');
(async () => {
  const { b, page, BASE, reqs } = await open('DEV_ACC_LUONG_CHICUC2');
  try {
    await page.goto(BASE + '/document-management', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);
    await page.getByRole('button', { name: /Thêm mới/ }).first().click();
    await page.waitForTimeout(5000);
    console.log('URL', page.url());
    await page.screenshot({ path: path.join(OUT, 'dm-add.png'), fullPage: true });
    const f = await page.evaluate(() => [...document.querySelectorAll('label, .form-label, [class*=label]')].map(e => e.innerText.trim()).filter(Boolean).slice(0,60));
    console.log(f.join(' | '));
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
