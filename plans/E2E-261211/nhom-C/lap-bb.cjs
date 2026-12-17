'use strict';
// Lập BBXNKL mới (PM-1995). node lap-bb.cjs <save:0|1>
const { open, OUT } = require('./lib.cjs');
const path = require('path'), fs = require('fs');
const URL = '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=BBXNKL&treeNode=chi-cuc-1-sp_BBXNKL&goods=LT&method=NHAP_DTHAU&treeRoot=' + (process.env.E2E_ROOT || '21813');
const grp = (page, label) => page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: new RegExp('^\\s*' + label + '\\s*\\*?\\s*$') }) }).first();
async function pick(page, label, optText) {
  const g = grp(page, label); await g.scrollIntoViewIfNeeded();
  await g.locator('.p-select, [role=combobox]').first().click(); await page.waitForTimeout(1200);
  const filter = page.locator('.p-select-overlay input.p-select-filter, .p-select-overlay input').first();
  if (optText && await filter.count() && await filter.isVisible()) { await filter.fill(optText); await page.waitForTimeout(1200); }
  const opts = page.locator('[role=option]');
  const o = optText ? opts.filter({ hasText: optText }).first() : opts.first();
  await o.click(); await page.waitForTimeout(2500);
}
async function addRow(page) {
  await page.getByRole('button', { name: /Thêm dòng/ }).first().click(); await page.waitForTimeout(1500);
  const info = await page.evaluate(() => Array.from(document.querySelectorAll('table input, table textarea, table .p-select, [class*=grid] input')).map((e) => (e.getAttribute('placeholder')||'') + '|' + e.tagName + '|' + (e.closest('td')||{}).cellIndex).slice(0, 30));
  const ins = page.locator('table input'); await ins.nth(0).fill('E2E-261211-C hạng mục 1'); await ins.nth(1).fill('Gói'); await ins.nth(2).fill('1'); console.log('ROW', JSON.stringify(info)); await page.locator('table input').first().scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(OUT, 'pm1995-00-row.png') });
}
(async () => {
  const save = process.argv[2] === '1';
  const { b, page, BASE, reqs } = await open('DTNN_ADMIN'); page.on('response', async (r) => { if (r.request().method() !== 'GET' && !/login|token/.test(r.url())) console.log('RESP', r.request().method(), r.url().replace(/^https?:\/\/[^/]+/, '').split('?')[0], r.status(), (await r.text().catch(() => '')).slice(0, 300)); });
  try {
    await page.goto(BASE + URL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000); await page.screenshot({ path: path.join(OUT, 'pm1995-00-load.png') });
    await grp(page, 'Nội dung công việc').locator('input').fill('E2E-261211-C Lắp đặt thử nghiệm PM-1995');
    await grp(page, 'Ngày lập biên bản').locator('input').fill('11/12/2026');
    await page.keyboard.press('Escape');
    await grp(page, 'Địa điểm').locator('input').first().fill('E2E-261211-C Kho Phúc Lý');
    await grp(page, 'Đơn vị/vị trí lưu kho').scrollIntoViewIfNeeded(); await grp(page, 'Đơn vị/vị trí lưu kho').locator('.p-treeselect, p-treeselect, .p-select, .cmm-tree-select').first().click(); await page.waitForTimeout(2500); await page.screenshot({ path: path.join(OUT, 'pm1995-00-kho-options.png') }); const KHO = process.env.E2E_KHO || 'E2E1114BLK NK BG lt-dthau'; await page.locator('.p-tree-node-label, .p-treenode-label, [role=treeitem]').filter({ hasText: new RegExp('^\\s*' + KHO + '\\s*$') }).first().click(); await page.waitForTimeout(3000);
    await pick(page, 'Bên A — Họ tên', 'T175 Chi cục trưởng');
    await grp(page, 'Mô tả khối lượng công việc hoàn thành').locator('textarea').fill('E2E-261211-C mô tả khối lượng');
    await page.waitForTimeout(1500);
    await addRow(page);
    await page.evaluate(() => { const m = document.querySelector('main') || document.body; document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible') e.scrollTop = e.scrollHeight; }); }); await page.waitForTimeout(1000); await page.screenshot({ path: path.join(OUT, 'pm1995-00-cuoi-form.png') });
    const read = async (l) => grp(page, l).evaluate((e) => e.innerText.replace(/\s+/g, ' ').trim());
    console.log('A-donvi:', await read('Bên A — Đơn vị'), '\nA-hoten:', await read('Bên A — Họ tên'), '\nA-chucvu:', await read('Bên A — Chức vụ'), '\nKho:', await read('Đơn vị/vị trí lưu kho'));
    await grp(page, 'Bên A — Họ tên').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'pm1995-01-chon-cct.png') });
    if (save) {
      console.log('BTNS', JSON.stringify(await page.evaluate(() => Array.from(document.querySelectorAll('button')).filter((b) => /Lưu/.test(b.innerText)).map((b) => { const r = b.getBoundingClientRect(); return [b.innerText.trim(), Math.round(r.x), Math.round(r.y), b.disabled, b.className.slice(0,40)]; })))); const sb = page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }); await sb.first().scrollIntoViewIfNeeded(); await sb.first().click(); await page.waitForTimeout(1500); await page.screenshot({ path: path.join(OUT, 'pm1995-02a-click.png') });
      await page.waitForTimeout(8000);
      console.log('INVALID:', JSON.stringify(await page.evaluate(() => Array.from(document.querySelectorAll('.ng-invalid:not(form):not(cmm-form)')).slice(0,15).map((e) => { const g = e.closest('.cmm-form-group'); const l = g && g.querySelector('label'); return (l ? l.innerText.trim() : e.tagName) + ':' + e.tagName; }))));
      console.log('URL sau Luu', page.url(), JSON.stringify(reqs)); console.log('MSG:', (await page.locator('.p-toast-message, .p-message, .text-red-500, .p-error, [class*=error]').allInnerTexts()).join(' ; ').slice(0,600)); await page.screenshot({ path: path.join(OUT, 'pm1995-02-sau-luu-full.png'), fullPage: true });
      await page.screenshot({ path: path.join(OUT, 'pm1995-02-sau-luu.png') });
    }
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });















