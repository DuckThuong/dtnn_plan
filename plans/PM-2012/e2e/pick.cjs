'use strict';
// Chọn giá trị cho ô p-select theo nhãn: PICK="Nhãn=giá trị;Nhãn2=giá trị2" (chỉ thao tác form, không Lưu)
module.exports = async (page) => {
  for (const pair of (process.env.PICK || '').split(';').filter(Boolean)) {
    const [lbl, val] = pair.split('=');
    const grp = page.locator('.cmm-form-group', { has: page.locator('label', { hasText: lbl }) }).first();
    await grp.locator('p-select').first().click();
    await page.waitForTimeout(1500);
    const f = page.locator('.p-select-overlay input, .p-select-filter').first();
    if (await f.count()) { await f.fill(val); await page.waitForTimeout(1200); }
    await page.locator('.p-select-option, li[role=option]').filter({ hasText: val }).first().click();
    console.log('PICKED', lbl, '=', val);
    await page.waitForTimeout(5000);
  }
  const sel = await page.evaluate(() => [...document.querySelectorAll('p-select')].map((s) => (s.closest('.cmm-form-group')?.querySelector('label')?.innerText || '') + ':' + s.innerText.trim().slice(0, 40)));
  console.log('SEL', JSON.stringify(sel));
};
