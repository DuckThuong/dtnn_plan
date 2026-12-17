'use strict';
// node c2-attach.cjs <tệp1> [tệp2 ...] : mở 37743, Chỉnh sửa, thêm 1 dòng file đính kèm cho mỗi tệp, Lưu.
const { open } = require('../nhom-C/lib.cjs');
const A = __dirname + '/anh';
(async () => {
  const files = process.argv.slice(2);
  const { b, page, BASE, reqs } = await open('DTNN_ADMIN');
  page.on('requestfailed', (r) => console.log('FAILED', r.method(), r.url().replace(/^https?:\/\/[^/]+/, ''), r.failure().errorText));
  page.on('response', (r) => { if (r.request().method() !== 'GET') console.log('RESP', r.status(), r.request().method(), r.url().replace(/^https?:\/\/[^/]+/, '')); });
  try {
    await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/' + (process.env.DOCID || '37743') + '?docCode=BBXNKL&mode=view&goods=LT&method=NHAP_DTHAU&treeRoot=22040', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    await page.locator('button', { hasText: 'Chỉnh sửa' }).first().click(); await page.waitForTimeout(5000);
    for (let i = 0; i < files.length; i++) {
      await page.locator('button', { hasText: 'Thêm dòng' }).nth(1).click(); await page.waitForTimeout(2000);
      const row = page.locator('p-table, table').filter({ hasText: 'Tên file' }).locator('tbody tr').nth(i);
      await row.locator('input').first().fill('E2E-261211-C2 tệp ' + (i + 1));
      const [fc] = await Promise.all([page.waitForEvent('filechooser'), row.locator('button.p-button:not(.p-button-danger)').first().click()]);
      await fc.setFiles(files[i]); await page.waitForTimeout(3500);
    }
    await page.screenshot({ path: A + '/c2-05-da-chon-file.png', fullPage: false });
    await page.locator('button', { hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(3000);
    console.log('TOAST:', await page.evaluate(() => Array.from(document.querySelectorAll('.p-toast-message')).map((e)=>e.innerText.trim().replace(/\s+/g,' ')).join(' || ')));
    await page.waitForTimeout(6000);
    await page.screenshot({ path: A + '/c2-06-sau-luu-dinh-kem.png' });
    console.log('URL', page.url()); console.log(reqs.join('\n'));
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });


