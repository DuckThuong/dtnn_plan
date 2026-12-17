const { login, OUT, WEB } = require('./ui.cjs');
const { fillHead } = require('./q2.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await fillHead(page);
  await page.getByRole('button', { name: /Thêm dòng/ }).click();
  await page.waitForTimeout(1500);
  const cells = page.locator('tbody tr').first().locator('[role=combobox]');
  console.log('cells', await cells.count());
  await cells.nth(0).click(); await page.waitForTimeout(800);
  await page.locator('[role=option]').filter({ hasText: 'Điểm kho Phúc Lý' }).first().click();
  await page.waitForTimeout(2500);
  console.log('cells after', await cells.count());
  await page.screenshot({ path: OUT + '/r1.png', fullPage: true });
  console.log(await page.locator('tbody tr').first().innerHTML().then(s=>s.slice(0,1800)));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
