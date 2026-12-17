const { login, OUT, WEB } = require('./ui.cjs');
const { fillHead } = require('./q2.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await fillHead(page);
  await page.getByRole('button', { name: /Thêm dòng/ }).click();
  await page.waitForTimeout(1500);
  const cells = page.locator('tbody tr').first().locator('[role=combobox]');
  await cells.nth(0).click(); await page.waitForTimeout(800);
  await page.locator('[role=option]').filter({ hasText: 'Điểm kho Phúc Lý' }).first().click();
  await page.waitForTimeout(1500);
  await cells.nth(1).click(); await page.waitForTimeout(1500); await page.screenshot({ path: OUT + '/ten-hang-khong-co-du-lieu.png' });
  console.log((await page.locator('[role=option], .p-select-option').allInnerTexts()).map(s=>s.trim()).slice(0,40));
  const f = page.locator('.p-select-overlay input').first();
  if (await f.count()) { await f.fill('Gạo'); await page.waitForTimeout(1200); console.log('gao:', (await page.locator('[role=option]').allInnerTexts()).map(s=>s.trim()).slice(0,30)); }
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });