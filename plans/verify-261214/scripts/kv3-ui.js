'use strict';
/* Tiện ích thao tác form DEV theo NHÃN trường (PrimeNG). Không in mật khẩu. */

/** Đánh dấu control gần nhất sau nhãn `label` (khớp regex chuỗi) bằng data-kv3=<tag>. idx: lần xuất hiện thứ mấy. */
async function markField(page, label, tag, idx = 0) {
  return page.evaluate(({ label, tag, idx }) => {
    const re = new RegExp(label);
    const labs = [...document.querySelectorAll('label')].filter((l) => l.offsetParent && re.test((l.innerText || '').replace(/\s*\*\s*$/, '').trim()));
    const l = labs[idx];
    if (!l) return { ok: false, found: labs.length };
    let c = l.parentElement;
    for (let i = 0; i < 5 && c; i++) {
      const el = c.querySelector('p-select, p-dropdown, .p-select, .p-dropdown, p-autocomplete, p-multiselect, p-datepicker, p-calendar, textarea, input:not([type=hidden])');
      if (el) { document.querySelectorAll('[data-kv3="' + tag + '"]').forEach((x) => x.removeAttribute('data-kv3')); el.setAttribute('data-kv3', tag); return { ok: true, tagName: el.tagName, cls: el.className }; }
      c = c.parentElement;
    }
    return { ok: false, found: labs.length, note: 'không thấy control' };
  }, { label, tag, idx });
}

async function optionTexts(page) {
  return page.locator('.p-select-overlay li, .p-dropdown-panel li, .p-autocomplete-overlay li, [role=option]').allInnerTexts().catch(() => []);
}

/** Chọn giá trị dropdown theo nhãn; optRe: regex chuỗi. Trả danh sách lựa chọn đã thấy. */
async function pick(page, label, optRe, { idx = 0, filter = null } = {}) {
  const tag = 'f' + Math.random().toString(36).slice(2, 8);
  const m = await markField(page, label, tag, idx);
  if (!m.ok) return { ok: false, step: 'mark', m };
  const el = page.locator('[data-kv3="' + tag + '"]');
  if (/p-disabled/.test(m.cls || '')) return { ok: false, step: 'disabled', value: (await el.innerText().catch(() => '')).trim() };
  await el.click({ timeout: 8000 });
  await page.waitForTimeout(1200);
  if (filter) {
    const fi = page.locator('.p-select-overlay input, .p-dropdown-panel input, .p-select-filter').first();
    if (await fi.count()) { await fi.fill(filter); await page.waitForTimeout(1500); }
  }
  const opts = await optionTexts(page);
  const re = new RegExp(optRe);
  const o = page.locator('.p-select-overlay li, .p-dropdown-panel li, [role=option]').filter({ hasText: re }).first();
  if (!(await o.count())) { await page.keyboard.press('Escape'); return { ok: false, step: 'option', opts }; }
  await o.click();
  await page.waitForTimeout(1500);
  return { ok: true, opts };
}

async function fill(page, label, value, { idx = 0 } = {}) {
  const tag = 'f' + Math.random().toString(36).slice(2, 8);
  const m = await markField(page, label, tag, idx);
  if (!m.ok) return { ok: false, m };
  let el = page.locator('[data-kv3="' + tag + '"]');
  const tn = m.tagName.toLowerCase();
  if (!['input', 'textarea'].includes(tn)) el = el.locator('input, textarea').first();
  await el.fill(value);
  await page.waitForTimeout(500);
  return { ok: true };
}

module.exports = { markField, pick, fill, optionTexts };
