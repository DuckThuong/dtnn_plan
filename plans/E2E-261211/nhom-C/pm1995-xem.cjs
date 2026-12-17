'use strict';
// PM-1995: mo Xem 37750 (chi doc), chup vung Ben A. Chan PUT/POST ghi, DELETE, PATCH.
const { open, OUT } = require('./lib.cjs'); const path = require('path');
const grp = (page, label) => page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: new RegExp('^\\s*' + label + '\\s*\\*?\\s*$') }) }).first();
(async () => {
  const { b, page, BASE } = await open('DTNN_ADMIN');
  await page.route('**/*', (r) => (['PUT', 'DELETE', 'PATCH'].includes(r.request().method()) ? r.abort() : r.continue()));
  try {
    await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/37750?docCode=BBXNKL&mode=view&goods=LT&method=NHAP_DTHAU&treeRoot=21813', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(10000);
    const read = (l) => grp(page, l).evaluate((e) => (e.innerText + ' ' + Array.from(e.querySelectorAll('input')).map((i) => i.value).join(' ')).replace(/\s+/g, ' ').trim());
    console.log('XEM:', await read('Bên A — Họ tên'), '|', await read('Bên A — Chức vụ'));
    await grp(page, 'Bên A — Họ tên').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'pm1995-07-xem-lai-sau-luu.png') });
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
