const fs = require('fs');
// D20 E2E (T-425): CASE=1..4. Tạo QĐ kiểm kê Chi cục qua menu Căn cứ quản lý hàng → Thêm mới → Lưu.
const CASES = { 1: { kind: 'Đột xuất', basis: null }, 2: { kind: 'Định kỳ', basis: '394/QĐ-CDTNN' }, 3: { kind: 'Định kỳ', basis: null }, 4: { kind: 'Đột xuất', basis: '392/QĐ-CDTNN' } };
module.exports = async ({ page, log }) => {
  const n = process.env.CASE, c = { ...CASES[n] }; const OUT = process.env.OUT; if (process.env.BASIS) c.basis = process.env.BASIS; if (process.env.TAG) log('> TAG', process.env.TAG);
  const saves = [];
  page.on('response', async (r) => { try { const q = r.request(); if (q.method() === 'POST' && /business-minutes/.test(r.url()) && !/field-options|preview|render|validate/.test(r.url())) { const t = await r.text(); saves.push({ url: r.url().replace(/^.*\/api\//, ''), status: r.status(), body: t.slice(0, 1500) }); } } catch {} });
  const dd = (lab) => page.locator('label', { hasText: new RegExp('^\\s*' + lab) }).first().locator('xpath=following::*[contains(@class,"p-select") or contains(@class,"p-dropdown") or contains(@class,"p-autocomplete")][1]');
  const pick = async (lab, txt) => { await dd(lab).click({ timeout: 8000 }); await page.waitForTimeout(500); await page.locator('[role=option]').filter({ hasText: txt }).first().click({ timeout: 8000 }); await page.waitForTimeout(1000); };
  const toasts = async () => page.evaluate(() => [...document.querySelectorAll('.p-toast-message, .p-toast-detail, .p-dialog, .p-confirm-dialog, [role=alertdialog], [role=alert]')].filter(e => e.offsetParent !== null || e.getBoundingClientRect().width > 0).map(e => (e.className.split(' ')[0] + ': ' + e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 400)));
  await page.waitForTimeout(3000);
  await page.getByText('Căn cứ quản lý hàng', { exact: true }).first().click(); await page.waitForTimeout(2500);
  await page.getByRole('button', { name: /Thêm mới/ }).first().click(); await page.waitForTimeout(4000);
  await page.locator('label', { hasText: /^\s*Loại hàng/ }).first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500);
  log('> URL', page.url());
  await pick('Loại hàng', new RegExp(process.env.GOODS || 'Muối')); await pick('Hình thức', /Nhập chênh lệch kiểm kê/);
  const di = page.locator('label', { hasText: /^\s*Ngày ban hành\s*\*?\s*$/ }).first().locator('xpath=following::input[1]');
  await di.click(); await di.fill('17/12/2026'); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.waitForTimeout(500);
  await page.locator('label', { hasText: /^\s*Trích yếu/ }).first().locator('xpath=following::textarea[1]').fill(`E2E D20 T-425 ca ${n} (${c.kind}${c.basis ? ' + căn cứ' : ' + trống căn cứ'})`);
  await pick('Loại kiểm kê', new RegExp('^\\s*' + c.kind));
  if (c.basis) await pick('Số văn bản căn cứ', new RegExp(c.basis.replace(/\//g, '\\/')));
  await page.getByRole('button', { name: /Thêm dòng/ }).first().click({ timeout: 8000 }); await page.waitForTimeout(1500);
  if (process.env.REPLACE) { await dd('Văn bản bị thay thế').click({ timeout: 8000 }); await page.waitForTimeout(800); log('> REPLOPTS', JSON.stringify(await page.locator('[role=option]').allTextContents())); if (process.env.REPLACE === 'LIST') return; await page.locator('[role=option]').filter({ hasText: new RegExp(process.env.REPLACE) }).first().click({ timeout: 8000 }); await page.waitForTimeout(1000); }
  for (let k = 0; k < (await page.locator('tbody tr cmm-select .p-select-dropdown').count()); k++) { await page.locator('tbody tr cmm-select .p-select-dropdown').nth(k).click({ timeout: 8000 }); await page.waitForTimeout(800); const os = await page.locator('[role=option]').allTextContents(); log('> GRIDOPT', k, JSON.stringify(os.slice(0, 5))); await page.locator('[role=option]').first().click({ timeout: 8000 }); await page.waitForTimeout(1000); }
  if (process.env.DEBUG_ROW) { log('> ROW', await page.evaluate(() => { const t = [...document.querySelectorAll('tbody tr')].filter(e => e.offsetParent); return t.map(r => r.outerHTML.replace(/\s+/g, ' ').slice(0, 2500)).join('\n'); })); await page.screenshot({ path: `${OUT}/probe-row.png`, fullPage: true }); return; }
  await page.screenshot({ path: `${OUT}/ca${n}-1-form.png`, fullPage: true });
  log('> VALUES', await page.evaluate(() => [...document.querySelectorAll('input,textarea,.p-select-label')].filter(e=>e.offsetParent).map(e=>(e.value||e.textContent||'').trim()).filter(Boolean).join(' | ')));
  await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click({ timeout: 10000 });
  for (let i = 0; i < 4; i++) { await page.waitForTimeout(1500); log('> T+' + (i + 1) * 1.5 + 's TOASTS', JSON.stringify(await toasts())); if (i === 0) await page.screenshot({ path: `${OUT}/ca${n}-2-sau-luu.png`, fullPage: true }); }
  log('> SAVES', JSON.stringify(saves));
  log('> URL-END', page.url());
  await page.screenshot({ path: `${OUT}/ca${n}-3-cuoi.png`, fullPage: true });
};


