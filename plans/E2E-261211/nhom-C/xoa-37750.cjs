'use strict';
// Script don E2E-261211 nhom C: Xoa ban Du thao BBXNKL tren giao dien. node xoa-37750.cjs [id]
// Chi xoa khi DOC_HEADER con Du thao (nut Xoa chi hien voi Du thao). Kiem lai: SELECT STATUS FROM DOC_HEADER WHERE DOC_HEADER_ID=<id> (mong doi 0).
const { open, OUT } = require('./lib.cjs'); const path = require('path');
const ID = process.argv[2] || '37750';
(async () => {
  const { b, page, BASE } = await open('DTNN_ADMIN');
  page.on('response', (r) => { if (r.request().method() === 'DELETE' || /delete/i.test(r.url())) console.log('RESP', r.request().method(), r.url().replace(/^https?:\/\/[^/]+/, '').split('?')[0], r.status()); });
  try {
    await page.goto(BASE + `/document-dynamic/menu/NHAP_HANG_QT/${ID}?docCode=BBXNKL&mode=view&goods=LT&method=NHAP_DTHAU&treeRoot=21813`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    await page.screenshot({ path: path.join(OUT, `don-${ID}-1-truoc-xoa.png`) });
    await page.locator('button').filter({ hasText: /^\s*Xóa\s*$/ }).first().click(); await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT, `don-${ID}-2-hoi-xac-nhan.png`) });
    const dlg = page.locator('.p-dialog, .p-confirmdialog').last();
    await dlg.locator('button').filter({ hasText: /Xóa|Đồng ý|Xác nhận|Có/ }).last().click(); await page.waitForTimeout(6000);
    await page.screenshot({ path: path.join(OUT, `don-${ID}-3-sau-xoa.png`) });
    console.log('URL', page.url());
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
