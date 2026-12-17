// Dò màn tạo QĐ nhập khác (cấp Cục) ở Căn cứ quản lý hàng. Không Lưu.
module.exports = async ({ page, log, BASE }) => {
  const out = __dirname + '/out';
  const dd = (lab) => page.locator('label', { hasText: new RegExp('^\\s*' + lab) }).first().locator('xpath=following::*[contains(@class,"p-select") or contains(@class,"p-dropdown")][1]');
  const opts = async (lab) => { await dd(lab).click({ timeout: 8000 }); await page.waitForTimeout(1200); const o = await page.locator('[role=option]').allTextContents(); log(lab, JSON.stringify(o.slice(0, 25))); return o; };
  await page.waitForTimeout(3000);
  await page.goto(BASE + '/document-management/create');
  await page.locator('label', { hasText: /^\s*Loại hàng/ }).first().waitFor({ timeout: 120000 }); await page.waitForTimeout(2500);
  await opts('Loại hàng'); await page.locator('[role=option]').filter({ hasText: /Lương thực/ }).first().click(); await page.waitForTimeout(1500);
  await opts('Hình thức'); await page.locator('[role=option]').filter({ hasText: /khác/i }).first().click(); await page.waitForTimeout(2500);
  log('LABELS', JSON.stringify((await page.locator('label').allTextContents()).map((x) => x.trim())));
  await page.getByRole('button', { name: /Thêm dòng/ }).first().click({ timeout: 8000 }).catch((e) => log('no them dong', e.message.split('\n')[0])); await page.waitForTimeout(1500);
  log('TH', JSON.stringify(await page.locator('thead th').allTextContents()));
  log('BTN', JSON.stringify((await page.locator('button').allTextContents()).map((x) => x.trim()).filter(Boolean)));
  log('VALUES', await page.evaluate(() => [...document.querySelectorAll('input,textarea,.p-select-label')].filter((e) => e.offsetParent).map((e) => (e.value || e.textContent || '').trim()).filter(Boolean).join(' | ')));
  await page.screenshot({ path: out + '/d54-0-do-form.png', fullPage: true });
};
