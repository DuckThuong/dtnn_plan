'use strict';
// node c2-tai.cjs <số BB> <tên-ảnh-tiền-tố> : vào tab Tổng kết nhập hàng > BB xác nhận KL CVHT, tìm dòng, mở menu ba chấm, Tải file, lưu tệp vào ./tai-ve
const { open } = require('../nhom-C/lib.cjs'); const fs = require('fs');
const A = __dirname + '/anh';
(async () => {
  const [so, pre] = process.argv.slice(2);
  fs.mkdirSync(__dirname + '/tai-ve', { recursive: true });
  const { b, page, BASE } = await open('DTNN_ADMIN');
  page.on('response', (r) => { const u = r.url(); if (/render|download/.test(u)) console.log('RESP', r.status(), r.request().method(), u.replace(/^https?:\/\/[^/]+/, ''), r.headers()['content-type'], r.headers()['content-disposition']); });
  try {
    await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT?goods=LT&method=NHAP_DTHAU', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(6000);
    await page.locator('p-tab', { hasText: 'Tổng kết nhập hàng' }).first().click(); await page.waitForTimeout(4000);
    await page.locator('p-tab', { hasText: 'BB xác nhận KL CVHT' }).first().click(); await page.waitForTimeout(6000);
    await page.screenshot({ path: A + '/' + pre + '-20-ds-bbxnkl.png' });
    const row = page.locator('tr', { hasText: so }).first();
    console.log('so dong khop', await page.locator('tr', { hasText: so }).count());
    await row.locator('button').last().click(); await page.waitForTimeout(1500);
    await page.screenshot({ path: A + '/' + pre + '-21-menu-ba-cham.png' });
    console.log('menu:', await page.evaluate(() => Array.from(document.querySelectorAll('[role=menuitem], .p-menu-overlay li, .p-tieredmenu li')).map((e)=>e.innerText.trim()).join(' | ')));
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.getByText('Tải file', { exact: false }).locator('visible=true').first().click()]);
    const name = dl.suggestedFilename(); const out = __dirname + '/tai-ve/' + pre + '-' + name; await dl.saveAs(out);
    console.log('TAI VE', name, fs.statSync(out).size); await page.waitForTimeout(2000);
    await page.screenshot({ path: A + '/' + pre + '-22-sau-tai.png' });
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
