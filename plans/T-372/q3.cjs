const { login, OUT, WEB } = require('./ui.cjs');
const { fillHead } = require('./q2.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await fillHead(page);
  await page.getByRole('button', { name: /Thêm dòng/ }).click();
  await page.waitForTimeout(1500);
  const cells = page.locator('tbody tr').first().locator('[role=combobox]');
  for (const i of [0,1]) {
    await cells.nth(i).click(); await page.waitForTimeout(1200);
    console.log(i, (await page.locator('[role=option], .p-select-option').allInnerTexts()).map(s=>s.trim()).slice(0,40));
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  }
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });