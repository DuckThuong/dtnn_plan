'use strict';
const fs = require('fs'); const path = require('path');
const pwh = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-2059');
(async () => {
  const s = await pwh.open({ outDir: OUT, downloads: true });
  const { page } = s; const log = {};
  try {
    await page.goto(pwh.WEB + '/document-dynamic/menu/NHAP_HANG_QT/34062?docCode=NHVK&mode=view&goods=VT&method=NHAP_DTHAU', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(14000);
    log.text1 = (await page.locator('body').innerText()).slice(0, 3000);
    const rows = page.locator('tr', { hasText: 'PNK/' });
    log.rowCount = await rows.count();
    if (log.rowCount) { await rows.first().click(); await page.waitForTimeout(7000); }
    log.buttons = await page.locator('button:visible').evaluateAll((els) => els.map((e) => ({ t: (e.innerText || '').trim(), dis: e.disabled })).filter((b) => /Tải file mẫu|Nhập từ Excel|Lưu/i.test(b.t)));
    log.text2 = (await page.locator('body').innerText()).slice(0, 4000);
    const tpl = page.locator('button:visible', { hasText: 'Tải file mẫu' }).first();
    if (await tpl.count() && await tpl.isEnabled()) {
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), tpl.click()]);
      const f = path.join(OUT, 'template-34062-' + dl.suggestedFilename()); await dl.saveAs(f); log.template = f;
    }
    await page.screenshot({ path: path.join(OUT, 'nhvk-34062.png'), fullPage: true });
  } catch (e) { log.error = e.message; }
  finally { log.blocked = s.blocked; fs.writeFileSync(path.join(OUT, 'nhvk-34062.json'), JSON.stringify(log, null, 2)); console.log(JSON.stringify({ rowCount: log.rowCount, buttons: log.buttons, template: log.template, error: log.error, blocked: log.blocked })); console.log(log.text2); await s.close(); }
})();