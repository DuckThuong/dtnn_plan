'use strict';
/* T-253 bước 2 (CHỈ ĐỌC): giamsat_luong mở Căn cứ quản lý hàng → Thêm mới, chụp form QĐ nhập hàng. Không cho ghi. */
const { run } = require('./kv3-lib.js');

run({
  step: 's2-probe-qlvb-gsl', userKey: 'DEV_ACC_GIAMSAT_LUONG_USER', passKey: 'DEV_ACC_GIAMSAT_LUONG_PASSWORD', allow: [],
  fn: async (h) => {
    const { page, WEB } = h;
    await page.goto(WEB + '/document-management', { waitUntil: 'domcontentloaded' });
    await h.wait(5000);
    await h.shot('danh-sach');
    const add = page.locator('button:visible').filter({ hasText: /Thêm mới/ }).first();
    if (!(await add.count())) { h.ev({ note: 'không có nút Thêm mới' }); return; }
    await add.click();
    await h.wait(3000);
    await h.shot('sau-them-moi', true);
    const t = await h.dump('sau-them-moi');
    h.ev({ url: page.url(), buttons: await h.buttons(), text: t.slice(0, 4000) });
    const labels = await page.locator('label:visible').allInnerTexts();
    h.ev({ labels });
  },
});
