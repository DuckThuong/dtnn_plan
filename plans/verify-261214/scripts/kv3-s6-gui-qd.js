'use strict';
/* T-253 bước 6: giamsat_luong mở QĐ 38008 → Gửi duyệt (QLVB). dry = chặn ghi; write = cho submit. */
const { run, W } = require('./kv3-lib.js');
const MODE = process.argv[2] || 'dry';
const ID = process.argv[3] || '38008';
const U = process.argv[4] || 'DEV_ACC_GIAMSAT_LUONG';

run({
  step: 's6-gui-qd-' + ID + '-' + MODE, userKey: U + '_USER', passKey: U + '_PASSWORD',
  allow: MODE === 'write' ? ['submit', 'submitPut', { method: 'POST', re: /^\/config-engine\/api\/business-minutes\/\d+\/(send|submit)[\w-]*$/ }] : [],
  fn: async (h) => {
    const { page, WEB } = h;
    await page.goto(WEB + '/document-management/' + ID, { waitUntil: 'domcontentloaded' });
    await h.wait(6000);
    await h.shot('chi-tiet');
    h.ev({ buttons: await h.buttons() });
    const b = page.locator('button:visible').filter({ hasText: /Gửi duyệt|Trình duyệt|Trình ký/ }).first();
    if (!(await b.count())) { h.ev({ note: 'không có nút gửi duyệt' }); return; }
    await b.click(); await h.wait(2500);
    await h.shot('popup', true);
    const dlg = await page.locator('.p-dialog:visible').allInnerTexts().catch(() => []);
    h.ev({ dlg: dlg.map((x) => x.slice(0, 2500)), dlgBtns: await page.locator('.p-dialog:visible button').allInnerTexts().catch(() => []) });
    const ok = page.locator('.p-dialog:visible button').filter({ hasText: /Gửi duyệt|Gửi|Xác nhận|Đồng ý/ }).last();
    if (await ok.count()) { await ok.click(); await h.wait(5000); }
    await h.shot('sau-gui');
    h.ev({ k: 'sau-gui', url: page.url(), toasts: await h.toasts(), dlg: (await page.locator('.p-dialog:visible').allInnerTexts().catch(() => [])).map((x) => x.slice(0, 800)) });
  },
});
