'use strict';
/* T-253 bước 4 (CHỈ ĐỌC): giamsat_luong điền form QĐ VT Nhập khác + Thêm dòng, xem editor dòng. Không lưu. */
const { run } = require('./kv3-lib.js');
const ui = require('./kv3-ui.js');

run({
  step: 's4-probe-row', userKey: 'DEV_ACC_GIAMSAT_LUONG_USER', passKey: 'DEV_ACC_GIAMSAT_LUONG_PASSWORD', allow: [],
  fn: async (h) => {
    const { page, WEB } = h;
    await page.goto(WEB + '/document-management/create', { waitUntil: 'domcontentloaded' });
    await h.wait(5000);
    h.ev({ k: 'loai-hang', r: await ui.pick(page, '^Loại hàng$', 'Vật tư') });
    h.ev({ k: 'hinh-thuc', r: await ui.pick(page, '^Hình thức$', 'Nhập khác') });
    await h.wait(2000);
    await page.locator('button:visible').filter({ hasText: /Thêm dòng/ }).first().click();
    await h.wait(2500);
    await h.shot('sau-them-dong', true);
    const rowHtml = await page.evaluate(() => {
      const t = [...document.querySelectorAll('table')].find((x) => /Chi cục/.test(x.innerText) && /Tên hàng/.test(x.innerText));
      return t ? t.querySelector('tbody').innerHTML.slice(0, 6000) : 'không thấy bảng';
    });
    require('fs').writeFileSync(require('path').join(h.OUT, 'row.html'), rowHtml, 'utf8');
    h.ev({ buttons: await h.buttons() });
    const dlg = await page.locator('.p-dialog:visible').allInnerTexts().catch(() => []);
    h.ev({ dlg: dlg.map((x) => x.slice(0, 2000)) });
  },
});
