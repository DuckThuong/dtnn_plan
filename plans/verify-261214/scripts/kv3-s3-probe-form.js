'use strict';
/* T-253 bước 3 (CHỈ ĐỌC): giamsat_luong điền thử form QĐ nhập hàng VT Nhập khác để xem lưới chi tiết. Không lưu. */
const { run } = require('./kv3-lib.js');
const ui = require('./kv3-ui.js');

run({
  step: 's3-probe-form', userKey: 'DEV_ACC_GIAMSAT_LUONG_USER', passKey: 'DEV_ACC_GIAMSAT_LUONG_PASSWORD', allow: [],
  fn: async (h) => {
    const { page, WEB } = h;
    await page.goto(WEB + '/document-management/create', { waitUntil: 'domcontentloaded' });
    await h.wait(5000);
    h.ev({ k: 'loai-hang', r: await ui.pick(page, '^Loại hàng$', 'Vật tư') });
    h.ev({ k: 'hinh-thuc', r: await ui.pick(page, '^Hình thức$', 'Nhập khác') });
    await h.wait(2000);
    h.ev({ k: 'loai-vb', r: await ui.pick(page, '^Loại văn bản$', 'Quyết định') });
    await h.shot('sau-chon', true);
    const t = await h.dump('sau-chon');
    h.ev({ labels: await page.locator('label:visible').allInnerTexts(), buttons: await h.buttons() });
    h.ev({ text: t.slice(t.indexOf('Quyết định/công văn'), t.indexOf('Quyết định/công văn') + 3000) });
  },
});
