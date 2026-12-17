const fs = require('fs');
// D20 ca 4 (đường SỬA): mở QĐ 17/QĐ-CC-KV2 (id 38243, Định kỳ + căn cứ 394) từ danh sách QLVB → Chỉnh sửa → Loại kiểm kê = Đột xuất (có căn cứ) → Lưu.
module.exports = async ({ page, log }) => {
  const OUT = process.env.OUT; const saves = [];
  page.on('response', async (r) => { try { const q = r.request(); if (['POST', 'PUT', 'PATCH'].includes(q.method()) && /business-minutes/.test(r.url()) && !/field-options|preview|render|validate|grid-rows/.test(r.url())) { const t = await r.text(); saves.push({ m: q.method(), url: r.url().replace(/^.*\/api\//, ''), status: r.status(), body: t.slice(0, 1600) }); } } catch {} });
  const toasts = async () => page.evaluate(() => [...document.querySelectorAll('.p-toast-message')].map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 300)));
  await page.waitForTimeout(3000);
  await page.getByText('Căn cứ quản lý hàng', { exact: true }).first().click(); await page.waitForTimeout(3000);
  await page.goto(process.env.BASE + '/document-management/38243'); await page.waitForTimeout(6000);
  log('> URL', page.url());
  await page.locator('button').filter({ hasText: /^\s*Chỉnh sửa\s*$/ }).first().click({ timeout: 10000 }); await page.waitForTimeout(4000);
  const dd = (lab) => page.locator('label', { hasText: new RegExp('^\\s*' + lab) }).first().locator('xpath=following::*[contains(@class,"p-select") or contains(@class,"p-dropdown")][1]');
  await page.screenshot({ path: `${OUT}/ca4-0-truoc-sua.png`, fullPage: true });
  await dd('Loại kiểm kê').click({ timeout: 8000 }); await page.waitForTimeout(500);
  await page.locator('[role=option]').filter({ hasText: /^\s*Đột xuất/ }).first().click({ timeout: 8000 }); await page.waitForTimeout(1000);
  log('> VALUES', await page.evaluate(() => [...document.querySelectorAll('input,textarea,.p-select-label')].filter(e => e.offsetParent).map(e => (e.value || e.textContent || '').trim()).filter(Boolean).join(' | ')));
  await page.screenshot({ path: `${OUT}/ca4-1-form.png`, fullPage: true });
  await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click({ timeout: 10000 });
  for (let i = 0; i < 4; i++) { await page.waitForTimeout(1500); log('> T+' + (i + 1) * 1.5 + 's TOASTS', JSON.stringify(await toasts())); if (i === 0) await page.screenshot({ path: `${OUT}/ca4-2-sau-luu.png`, fullPage: true }); }
  log('> SAVES', JSON.stringify(saves)); log('> URL-END', page.url());
  await page.screenshot({ path: `${OUT}/ca4-3-cuoi.png`, fullPage: true });
};

