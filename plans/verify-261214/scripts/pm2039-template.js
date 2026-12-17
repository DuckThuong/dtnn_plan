'use strict';
/* PM-2039: quản trị mở bản NHVK (argv[2] = id, argv[3] = số PNK cần chọn), bấm Tải file mẫu, lưu file — CHỈ ĐỌC. */
const fs = require('fs');
const path = require('path');
const { open, WEB } = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2039');
const ID = process.argv[2];
const PNK = process.argv[3];
const QS = process.argv[4] || 'docCode=NHVK&mode=view&goods=VT';

(async () => {
  const s = await open({ outDir: OUT, downloads: true });
  const { page } = s;
  const log = { id: ID, pnk: PNK };
  try {
    await page.goto(`${WEB}/document-dynamic/menu/NHAP_HANG_QT/${ID}?${QS}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(10000);
    log.url = page.url();
    const row = page.locator('tr', { hasText: PNK }).first();
    if (await row.count()) { await row.click(); await page.waitForTimeout(6000); log.rowClicked = true; }
    log.radios = await page.locator('input[type=radio]').evaluateAll((els) => els.map((e) => ({ checked: e.checked, dis: e.disabled })));
    log.buttons = await page.locator('button:visible').evaluateAll((els) => els.map((e) => ({ t: (e.innerText || '').trim(), dis: e.disabled }))
      .filter((b) => /Tải file mẫu|Nhập từ Excel|Lưu/.test(b.t)));
    await page.screenshot({ path: path.join(OUT, `nhvk-${ID}.png`), fullPage: true });
    const tpl = page.locator('button:visible', { hasText: 'Tải file mẫu' }).first();
    if ((await tpl.count()) && (await tpl.isEnabled())) {
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), tpl.click()]);
      const f = path.join(OUT, `template-${ID}-${dl.suggestedFilename()}`);
      await dl.saveAs(f);
      log.template = f;
    } else {
      log.template = 'không có / khoá nút Tải file mẫu';
    }
  } catch (e) {
    log.error = e.message;
  } finally {
    log.blocked = s.blocked;
    log.templateCalls = s.responses.filter((r) => /template/i.test(r.url));
    fs.writeFileSync(path.join(OUT, `nhvk-${ID}.json`), JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify(log, null, 1));
    await s.close();
  }
})();
