// B1: admin_dtnn tạo QĐ nhập khác cấp Cục (2 dòng: Chi cục KV I + KV III) → Lưu → tải Word của Dự thảo qua popup Xem văn bản.
const fs = require('fs');
module.exports = async ({ page, log, BASE, api }) => {
  const out = __dirname + '/out'; const saves = [];
  page.on('response', async (r) => { try { const q = r.request(); if (['POST', 'PUT'].includes(q.method()) && /business-minutes/.test(r.url()) && !/field-options|preview|render|validate|grid-rows|policy|ref-links/.test(r.url())) saves.push({ m: q.method(), u: r.url().replace(BASE, ''), s: r.status(), b: (await r.text()).slice(0, 700) }); } catch { /* ignore */ } });
  const dd = (lab) => page.locator('label', { hasText: new RegExp('^\\s*' + lab) }).first().locator('xpath=following::*[contains(@class,"p-select") or contains(@class,"p-dropdown")][1]');
  const pick = async (lab, rx) => { await dd(lab).click({ timeout: 8000 }); await page.waitForTimeout(800); await page.locator('[role=option]').filter({ hasText: rx }).first().click({ timeout: 8000 }); await page.waitForTimeout(1500); };
  await page.waitForTimeout(3000);
  await page.goto(BASE + '/document-management/create');
  await page.locator('label', { hasText: /^\s*Loại hàng/ }).first().waitFor({ timeout: 120000 }); await page.waitForTimeout(2500);
  await pick('Loại hàng', /Lương thực/); await pick('Hình thức', /Nhập khác/); await page.waitForTimeout(1500);
  await page.locator('label', { hasText: /^\s*Trích yếu/ }).first().locator('xpath=following::textarea[1]').fill('E2E T-433 D54 D58 ' + (process.env.TAG || 'A'));
  await page.locator('label', { hasText: /^\s*Lý do nhập/ }).first().locator('xpath=following::*[self::textarea or self::input][1]').fill('E2E T-433 kiem thu').catch(() => log('khong co o Ly do nhap'));
  const want = (process.env.BRANCHES || 'khu vực I$;khu vực III$').split(';');
  for (let i = 0; i < want.length; i++) {
    await page.getByRole('button', { name: /Thêm dòng/ }).first().click({ timeout: 8000 }); await page.waitForTimeout(1500);
    const row = page.locator('tbody tr').filter({ has: page.locator('.p-select') }).nth(i);
    await row.locator('.p-select').nth(0).click({ timeout: 8000 }); await page.waitForTimeout(1000);
    const o = await page.locator('[role=option]').allTextContents(); log('CHI CUC', JSON.stringify(o));
    await page.locator('[role=option]').filter({ hasText: new RegExp(want[i] + '\\s*') }).first().click({ timeout: 8000 }); await page.waitForTimeout(1200);
    await row.locator('.p-select').nth(1).click({ timeout: 8000 }); await page.waitForTimeout(1200);
    log('TEN HANG', JSON.stringify((await page.locator('[role=option]').allTextContents()).slice(0, 6)));
    await page.locator('[role=option]').first().click({ timeout: 8000 }); await page.waitForTimeout(1200);
    const inp = row.locator('input').filter({ visible: true }).last(); await inp.click(); await inp.fill('100'); await page.keyboard.press('Tab'); await page.waitForTimeout(800);
    log('ROW', i, (await row.innerText()).replace(/\s+/g, ' '), JSON.stringify(await row.locator('input').evaluateAll((a) => a.map((x) => x.value))));
  }
  const di = page.locator('label', { hasText: /^\s*Ngày ban hành\s*\*?\s*$/ }).first().locator('xpath=following::input[1]');
  await di.click(); await page.keyboard.type('17/12/2026', { delay: 60 }); await page.keyboard.press('Enter'); await page.waitForTimeout(500); await page.keyboard.press('Tab'); await page.waitForTimeout(800);
  log('NGAY BAN HANH', await di.inputValue());
  if (!(await di.inputValue())) { log('DUNG: ngay trong'); return; }
  await page.screenshot({ path: out + '/d54-1-form.png', fullPage: true });
  await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click({ timeout: 10000 });
  await page.waitForTimeout(6000);
  log('SAVES', JSON.stringify(saves)); log('URL', page.url());
  log('TOAST', JSON.stringify(await page.locator('.p-toast-message, small.p-error, .p-error').allTextContents()));
  await page.screenshot({ path: out + '/d54-2-sau-luu.png', fullPage: true });
};
