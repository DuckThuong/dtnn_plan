'use strict';
/* luong_chicuc3: màn NHVK nhánh 15/QĐ-CC-KV3, chọn dòng PNK (argv[2], mặc định PNK/0008/2026/CC-KV3), ghi trạng thái nút,
 * thử bấm Tải file mẫu (nếu bật) để lấy file mẫu — CHỈ ĐỌC (template là POST được phép). */
const fs = require('fs');
const path = require('path');
const { open, WEB } = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2061');
const PNK = process.argv[2] || 'PNK/0008/2026/CC-KV3';
const TAG = PNK.split('/')[1];

async function buttons(page) {
  return page.locator('button:visible').evaluateAll((els) => els.map((e) => ({ t: (e.innerText || '').trim(), dis: e.disabled }))
    .filter((b) => /Tải file mẫu|Nhập từ Excel|Lưu|Xóa|Thêm/i.test(b.t)));
}

(async () => {
  const s = await open({ userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD', outDir: OUT, downloads: true });
  const { page } = s;
  const log = {};
  try {
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=NHVK&treeNode=chi-cuc-1-sp_NHVK&goods=VT&method=NHAP_DCNB&treeRoot=37570', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(9000);
    log.before = await buttons(page);
    await page.locator('tr', { hasText: PNK }).first().click();
    await page.waitForTimeout(6000);
    log.after = await buttons(page);
    log.radios = await page.locator('input[type=radio]').evaluateAll((els) => els.map((e) => ({ v: e.value, checked: e.checked, dis: e.disabled, label: (e.closest('label')?.innerText || e.parentElement?.innerText || '').trim() })));
    await page.screenshot({ path: path.join(OUT, `row-${TAG}.png`), fullPage: true });
    fs.writeFileSync(path.join(OUT, `row-${TAG}-text.txt`), await page.locator('body').innerText(), 'utf8');
    const tpl = page.locator('button:visible', { hasText: 'Tải file mẫu' }).first();
    if (await tpl.isEnabled()) {
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), tpl.click()]);
      const f = path.join(OUT, `template-${TAG}-${dl.suggestedFilename()}`);
      await dl.saveAs(f);
      log.template = f;
    } else {
      log.template = 'nút Tải file mẫu đang khoá';
    }
  } catch (e) {
    log.error = e.message;
  } finally {
    log.blocked = s.blocked;
    fs.writeFileSync(path.join(OUT, `row-${TAG}.json`), JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify(log, null, 1));
    await s.close();
  }
})();
