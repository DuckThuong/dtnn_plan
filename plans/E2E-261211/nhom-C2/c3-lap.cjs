'use strict';
// Lập BBXNKL mới (PM-1995). node lap-bb.cjs <save:0|1>
const { open, OUT } = require('../nhom-C/lib.cjs');
const path = require('path'), fs = require('fs');
const URL = '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=BBXNKL&treeNode=chi-cuc-1-sp_BBXNKL&goods=LT&method=NHAP_DTHAU&treeRoot=22040';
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
(async () => {
  const save = process.argv[2] === '1';
  const { b, page, BASE } = await open(process.env.UK);
  try {
    await page.goto(BASE + URL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000); await page.screenshot({ path: path.join(__dirname+'/anh', 'c3-00-load.png') });
    await grp(page, 'Nội dung công việc').locator('input').fill((process.env.CONTENT || 'E2E-261211-C2 PM-2004'));
    await grp(page, 'Ngày lập biên bản').locator('input').fill('11/12/2026');
    await page.keyboard.press('Escape');
    await grp(page, 'Địa điểm').locator('input').first().fill('E2E-261211-C Kho Phúc Lý');
    await grp(page, 'Đơn vị/vị trí lưu kho').scrollIntoViewIfNeeded(); await grp(page, 'Đơn vị/vị trí lưu kho').locator('.p-treeselect, p-treeselect, .p-select, .cmm-tree-select').first().click(); await page.waitForTimeout(2500); await page.screenshot({ path: path.join(__dirname+'/anh', 'c3-00-kho-options.png') }); const KHO = process.env.E2E_KHO || 'E2E1114BLK NK BG lt-dthau'; await page.locator('.p-tree-node-label, .p-treenode-label, [role=treeitem]').filter({ hasText: new RegExp('^\\s*' + KHO + '\\s*$') }).first().click(); await page.waitForTimeout(3000);
    await pick(page, 'Bên A — Họ tên', 'T175 Chi cục trưởng');
    await grp(page, 'Mô tả khối lượng công việc hoàn thành').locator('textarea').fill('E2E-261211-C mô tả khối lượng');
    await page.waitForTimeout(1500);
    const read = async (l) => grp(page, l).evaluate((e) => e.innerText.replace(/\s+/g, ' ').trim());
    console.log('A-donvi:', await read('Bên A — Đơn vị'), '\nA-hoten:', await read('Bên A — Họ tên'), '\nA-chucvu:', await read('Bên A — Chức vụ'), '\nKho:', await read('Đơn vị/vị trí lưu kho'));
    await grp(page, 'Bên A — Họ tên').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(__dirname+'/anh', 'c3-01-chon-cct.png') });
    if (process.env.DUMP) { await page.evaluate(() => { document.querySelectorAll('*').forEach((e)=>{ const o=getComputedStyle(e).overflowY; if((o==='auto'||o==='scroll')&&e.scrollHeight>e.clientHeight) e.scrollTop=e.scrollHeight; }); }); await page.waitForTimeout(1500); await page.screenshot({ path: path.join(__dirname+'/anh','c3-01b-cuoi-form.png') }); console.log(await page.evaluate(() => Array.from(document.querySelectorAll('button, th, label')).map((e)=>e.tagName[0]+':'+e.innerText.trim().replace(/\s+/g,' ')).filter((x)=>x.length>2).join(' | '))); }
    if (process.env.ROW) { await page.locator('button', { hasText: 'Thêm dòng' }).first().click(); await page.waitForTimeout(2500); await page.screenshot({ path: path.join(__dirname+'/anh','c3-01c-them-dong.png') }); const ins = page.locator('tbody tr input'); await ins.nth(0).fill('E2E-261211-C2 hạng mục PM-2004'); await ins.nth(1).fill('m2'); await ins.nth(2).fill('10'); await page.keyboard.press('Tab'); await page.waitForTimeout(800); }
    if (save) {
      await page.locator('button', { hasText: /^\s*Lưu\s*$/ }).first().click();
      await page.waitForTimeout(3000); console.log('TOAST/ERR:', await page.evaluate(() => Array.from(document.querySelectorAll('.p-toast-message, .p-message, .p-error, .error, .invalid-feedback, small[class*=danger], .p-dialog')).map((e)=>e.innerText.trim().replace(/\s+/g,' ')).join(' || '))); await page.screenshot({ path: path.join(__dirname+'/anh','c3-02a-toast.png') }); await page.waitForTimeout(5000);
      console.log('URL sau Luu', page.url());
      await page.screenshot({ path: path.join(__dirname+'/anh', 'c3-02-sau-luu.png') });
    }
  } finally { await b.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });














