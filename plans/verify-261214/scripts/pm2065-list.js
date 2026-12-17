'use strict';
/* PM-2065: luong_chicuc3 mở danh sách Nhập hàng vào kho (VT · ĐCNB · tab Quản lý nhập hàng), ghi tiêu đề cột lưới,
 * bấm Xuất danh sách, lưu file — CHỈ ĐỌC (export là POST được phép). */
const fs = require('fs');
const path = require('path');
const { open, WEB } = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2065');

(async () => {
  const s = await open({ userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD', outDir: OUT, downloads: true });
  const { page } = s;
  const log = { steps: [] };
  try {
    await page.goto(WEB + (process.argv[2] || '/document-dynamic/menu/NHAP_HANG_QT?goods=VT&method=NHAP_DCNB&tab=sp_NHVK'), { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    log.url = page.url();
    await page.screenshot({ path: path.join(OUT, 'list-1.png'), fullPage: true });
    fs.writeFileSync(path.join(OUT, 'list-1-text.txt'), await page.locator('body').innerText(), 'utf8');
    // tab Nhập hàng vào kho nếu chưa chọn
    const tab = page.locator('text=Nhập hàng vào kho').first();
    if (await tab.count()) { await tab.click().catch(() => {}); await page.waitForTimeout(5000); log.steps.push('click tab Nhập hàng vào kho'); }
    log.headers = await page.locator('table thead th:visible, [role=columnheader]:visible').evaluateAll((els) => els.map((e) => (e.innerText || '').trim()).filter(Boolean));
    log.rows = await page.locator('table tbody tr:visible').evaluateAll((els) => els.slice(0, 10).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()));
    await page.screenshot({ path: path.join(OUT, 'list-2.png'), fullPage: true });
    const btn = page.locator('button:visible', { hasText: 'Xuất danh sách' }).first();
    if (await btn.count()) {
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), btn.click()]);
      const f = path.join(OUT, 'export-' + dl.suggestedFilename());
      await dl.saveAs(f);
      log.export = f;
    } else {
      log.export = 'không thấy nút Xuất danh sách';
    }
  } catch (e) {
    log.error = e.message;
    await page.screenshot({ path: path.join(OUT, 'list-error.png'), fullPage: true }).catch(() => {});
  } finally {
    log.blocked = s.blocked;
    log.exportCalls = s.responses.filter((r) => /export/i.test(r.url));
    fs.writeFileSync(path.join(OUT, 'list-log.json'), JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify(log, null, 1));
    await s.close();
  }
})();
