'use strict';
// Trợ giúp thao tác UI form động (PrimeNG) cho T-372. Không in mật khẩu/token.
const { login, OUT, WEB } = require('./lib.cjs');
exports.login = login; exports.OUT = OUT; exports.WEB = WEB;

// Dump nhãn + giá trị các ô đang hiện trong vùng nội dung chính (gọn)
exports.dump = async function (page, max = 80) {
  return page.evaluate((max) => {
    const out = [];
    const vis = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
    document.querySelectorAll('label, h4, h3, th').forEach((l) => {
      if (!vis(l)) return;
      const t = (l.textContent || '').trim().replace(/\s+/g, ' ');
      if (!t || t.length > 90) return;
      let v = '';
      const box = l.closest('div');
      if (box && l.tagName === 'LABEL') {
        const c = box.parentElement && box.parentElement.querySelector('[role=combobox], input, textarea, .p-select-label, .p-dropdown-label');
        if (c) v = (c.value !== undefined && c.value !== '' ? c.value : (c.getAttribute('aria-label') || c.textContent || '')).toString().trim().slice(0, 50);
      }
      out.push(l.tagName[0] + ': ' + t + (v ? '  = ' + v : ''));
    });
    return out.slice(0, max);
  }, max);
};

// Chọn trong dropdown PrimeNG theo nhãn; opt là chuỗi hoặc RegExp trong danh sách option
exports.pick = async function (page, label, opt) {
  const lab = page.locator('label').filter({ hasText: label }).first();
  const grp = lab.locator('xpath=ancestor::div[.//*[@role="combobox"]][1]');
  await grp.locator('[role=combobox], .p-select, .p-dropdown').first().click();
  await page.waitForTimeout(500);
  const o = page.locator('[role=option], .p-select-option, .p-dropdown-item').filter({ hasText: opt }).first();
  await o.click();
  await page.waitForTimeout(700);
};
exports.options = async function (page, label) {
  const lab = page.locator('label').filter({ hasText: label }).first();
  const grp = lab.locator('xpath=ancestor::div[.//*[@role="combobox"]][1]');
  await grp.locator('[role=combobox], .p-select, .p-dropdown').first().click();
  await page.waitForTimeout(600);
  const t = await page.locator('[role=option], .p-select-option, .p-dropdown-item').allInnerTexts();
  await page.keyboard.press('Escape');
  return t.map((x) => x.trim()).slice(0, 40);
};
