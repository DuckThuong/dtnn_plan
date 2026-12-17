'use strict';
// PM-1995: sua BB 37750 doi Ho ten Ben A sang Pho CCT, Luu. node sua-bb.cjs <id>
const { open, OUT } = require('./lib.cjs');
const path = require('path');
const ID = process.argv[2] || '37750'; const NAME = process.argv[3] || 'T123 Duyệt'; const TAG = process.argv[4] || '';
const grp = (page, label) => page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: new RegExp('^\\s*' + label + '\\s*\\*?\\s*$') }) }).first();
(async () => {
  const { b, page, BASE } = await open('DTNN_ADMIN');
  page.on('request', (q) => { if (q.method() === 'PUT' && /update/.test(q.url())) { try { const j = JSON.parse(q.postData()); const dump = JSON.stringify(j).match(/PARTY_A_REP_[A-Z]+[^,}]{0,80}/g); console.log('PUT BODY party_a:', JSON.stringify(dump)); require('fs').writeFileSync(require('path').join(OUT, 'put-body-' + ID + TAG + '.json'), JSON.stringify(j, null, 1)); } catch (e) { console.log('body?', e.message); } } });
  page.on('response', async (r) => { if (r.request().method() !== 'GET' && !/login|token|field-options/.test(r.url())) console.log('RESP', r.request().method(), r.url().replace(/^https?:\/\/[^/]+/, '').split('?')[0], r.status()); });
  try {
    await page.goto(BASE + `/document-dynamic/menu/NHAP_HANG_QT/${ID}?docCode=BBXNKL&mode=view&goods=LT&method=NHAP_DTHAU&treeRoot=21813`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    await page.screenshot({ path: path.join(OUT, 'pm1995' + TAG + '-03-xem.png') });
    await page.locator('button').filter({ hasText: /^\s*Chỉnh sửa\s*$/ }).first().click();
    await page.waitForTimeout(8000);
    const read = (l) => grp(page, l).evaluate((e) => e.innerText.replace(/\s+/g, ' ').trim());
    console.log('TRUOC:', await read('Bên A — Họ tên'), '|', await read('Bên A — Chức vụ'));
    const g = grp(page, 'Bên A — Họ tên'); await g.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'pm1995' + TAG + '-04-sua-truoc.png') });
    await g.locator('.p-select, [role=combobox]').first().click(); await page.waitForTimeout(1200);
    const f = page.locator('.p-select-overlay input').first();
    if (await f.count() && await f.isVisible()) { await f.fill('' + NAME + ''); await page.waitForTimeout(1200); }
    await page.locator('[role=option]').filter({ hasText: '' + NAME + '' }).first().click(); await page.waitForTimeout(3000);
    console.log('SAU CHON:', await read('Bên A — Họ tên'), '|', await read('Bên A — Chức vụ'));
    await g.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'pm1995' + TAG + '-05-chon-pho.png') });
    await page.getByRole('button', { name: 'Lưu', exact: true }).or(page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ })).first().click();
    await page.waitForTimeout(8000);
    console.log('URL sau Luu', page.url());
    await page.screenshot({ path: path.join(OUT, 'pm1995' + TAG + '-06-sau-luu.png') });
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });

