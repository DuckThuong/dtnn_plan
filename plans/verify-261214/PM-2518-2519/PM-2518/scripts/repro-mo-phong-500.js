'use strict';
// Mô phỏng lỗi BE ở tầng trình duyệt (route.fulfill) — KHÔNG ghi gì lên DEV. Chứng minh FE hiện câu chung dù BE trả message nghiệp vụ.
const path = require('path'); const fs = require('fs');
const { open, WEB } = require('./pw');
const OUT = path.resolve(__dirname, '..');
const URL = WEB + '/document-dynamic/menu/NHAP_HANG_QT/38007?docCode=BBKK&mode=view&goods=MUOI&method=NHAP_CLKK_DK&treeRoot=38005';
(async () => {
  const s = await open({ userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD', outDir: OUT });
  const body = { status: 500, message: 'Không tạo được văn bản từ mẫu in. Vui lòng kiểm tra lại thông tin chứng từ hoặc liên hệ quản trị hệ thống.', error: 'INTERNAL_ERROR' };
  await s.page.route(/\/business-minutes\/38007\/render\?.*view=true/, (r) => r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify(body) }));
  try {
    await s.page.goto(URL, { waitUntil: 'domcontentloaded' }); await s.page.waitForTimeout(9000);
    await s.page.getByText(/Xem văn bản/i).first().click(); await s.page.waitForTimeout(1200);
    await s.page.screenshot({ path: path.join(OUT, 'anh-mo-phong-500-toast.png') });
    await s.page.waitForTimeout(4000);
    await s.page.screenshot({ path: path.join(OUT, 'anh-mo-phong-500-popup.png') });
    console.log('popup text:', (await s.page.locator('.doc-print-dialog__state--error').innerText().catch(()=>'(khong thay)')).replace(/\s+/g,' '));
  } catch (e) { console.log('LOI', e.message.split('\n')[0]); }
  await s.close();
})();
