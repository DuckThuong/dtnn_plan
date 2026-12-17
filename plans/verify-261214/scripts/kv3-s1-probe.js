'use strict';
/* Bước 1 THĂM DÒ (chặn mọi ghi): admin_dtnn mở danh sách Vật tư · Nhập khác, bấm Thêm mới, chụp form QĐ. */
const { run } = require('./kv3-lib.js');
run({
  step: 's1-probe', userKey: 'DTNN_ADMIN_USER', passKey: 'DTNN_ADMIN_PASSWORD', allow: [],
  fn: async (h) => {
    const { page, WEB } = h;
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT?goods=VT&method=NHAP_KHAC', { waitUntil: 'domcontentloaded' });
    await h.wait(10000);
    await h.shot('danh-sach');
    h.ev({ url: page.url(), buttons: await h.buttons() });
    await h.dump('danh-sach');
    const add = page.locator('button:visible', { hasText: /Thêm mới|Lập|Tạo/ }).first();
    if (await add.count()) {
      await add.click(); await h.wait(4000);
      await h.shot('sau-them-moi');
      h.ev({ url: page.url(), buttons: await h.buttons() });
      const menu = await page.locator('.p-menu-item, .p-tieredmenu-item, [role=menuitem]').allInnerTexts().catch(() => []);
      h.ev({ menu });
      await h.dump('sau-them-moi');
    }
  },
});
