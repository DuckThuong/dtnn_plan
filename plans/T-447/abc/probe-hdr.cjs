// T-448 thăm dò: điền đầu form QĐ ĐCNB và liệt kê lựa chọn. KHÔNG Lưu.
const fs = require('fs');
module.exports = async ({ page, log, BASE, blocked }) => {
  await page.route(/\/(submit|save-and-submit|approve|reject|cancel|start[^/]*|finish[^/]*|execute[^/]*)(\?.*)?$/, r => { blocked.push('X ' + r.request().url()); return r.abort(); });
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=QDNH&goods=MUOI&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
  await page.getByText('Cấp đơn vị ban hành').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(5000);
  const grp = (label) => page.locator('div.cmm-form-group', { has: page.locator('label', { hasText: label }) }).first();
  const opts = async (label) => { const g = grp(label); await g.locator('.p-select, p-select').first().click(); await page.waitForTimeout(1500); const o = await page.locator('.p-select-overlay .p-select-option, .p-select-option').allInnerTexts(); return o.map(x => x.trim()); };
  const pick = async (label, re) => { const g = grp(label); await g.locator('.p-select, p-select').first().click(); await page.waitForTimeout(1500); const o = page.locator('.p-select-option').filter({ hasText: re }).first(); log('PICK', label, '=>', (await o.innerText()).trim()); await o.click(); await page.waitForTimeout(2500); };
  log('Cấp đơn vị ban hành opts', JSON.stringify(await opts('Cấp đơn vị ban hành'))); await page.keyboard.press('Escape');
  log('Loại văn bản opts', JSON.stringify(await opts('Loại văn bản'))); await page.keyboard.press('Escape');
  log('Đơn vị ban hành opts', JSON.stringify(await opts('Đơn vị ban hành'))); await page.keyboard.press('Escape');
  await page.screenshot({ path: __dirname + '/probe-hdr.png' });
};
