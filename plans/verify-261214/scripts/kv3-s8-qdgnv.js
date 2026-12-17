'use strict';
/* T-253 bước 8: luong_chicuc3 từ cây QĐ 38008 bấm "Thêm mới Bắt đầu thực hiện nhập hàng" → form QĐ giao NV.
 * dry: chỉ dò form + bấm Lưu (bị chặn, log body). write: cho create. */
const fs = require('fs'); const path = require('path');
const { run } = require('./kv3-lib.js');
const ui = require('./kv3-ui.js');
const MODE = process.argv[2] || 'dry';
const TY = 'E2E-261214 PM-2064 QĐ giao NV nhập VT (căn cứ 396/QĐ-CDTNN) — dữ liệu kiểm thử, xóa sau test';

run({
  step: 's8-qdgnv-' + MODE, userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD',
  allow: MODE === 'write' ? ['create'] : [],
  fn: async (h) => {
    const { page, WEB } = h;
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/38008?docCode=QDNH&mode=view&goods=VT&method=NHAP_KHAC&tab=grp_KHU_VUC', { waitUntil: 'domcontentloaded' });
    await h.wait(7000);
    await page.locator('button[aria-label*="Bắt đầu thực hiện"]:visible, button[title*="Bắt đầu thực hiện"]:visible').or(page.locator('button:visible').filter({ hasText: /Bắt đầu thực hiện/ })).first().click({ timeout: 10000 });
    await h.wait(6000);
    await h.shot('form', true);
    const t = await h.dump('form');
    const labels = await page.locator('label:visible').allInnerTexts();
    h.ev({ url: page.url(), buttons: await h.buttons(), labels });
    const html = await page.evaluate(() => [...document.querySelectorAll('table')].map((x) => x.innerText.slice(0, 1500)).join('\n=====\n'));
    fs.writeFileSync(path.join(h.OUT, 'tables.txt'), html, 'utf8');
    // Trích yếu nếu có ô trống
    if (labels.some((l) => /^Trích yếu/.test(l))) h.ev({ k: 'trich-yeu', r: await ui.fill(page, '^Trích yếu$', TY) });
    await h.shot('da-dien', true);
    const save = page.locator('button:visible').filter({ hasText: /^\s*Lưu\s*$/ }).first();
    if (!(await save.count())) { h.ev({ note: 'không có nút Lưu' }); return; }
    await save.click(); await h.wait(4000);
    const dlg = await page.locator('.p-dialog:visible').allInnerTexts().catch(() => []);
    h.ev({ k: 'sau-luu', url: page.url(), toasts: await h.toasts(), dlg: dlg.map((x) => x.slice(0, 1500)), invalid: await page.locator('.ng-invalid:visible, .p-invalid:visible, .text-red-500:visible, small.p-error:visible').allInnerTexts().catch(() => []) });
    await h.shot('sau-luu', true);
  },
});
