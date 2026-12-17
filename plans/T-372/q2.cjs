const { login, OUT, WEB, dump, pick, options } = require('./ui.cjs');
exports.fillHead = async function(page){
  await page.goto(WEB + '/document-management/create', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(3000);
  await pick(page, 'Loại hàng', 'Lương thực');
  await pick(page, 'Hình thức', 'Nhập theo kế hoạch');
  await pick(page, 'Phân loại', 'Quyết định');
  await pick(page, 'Loại văn bản', 'giao nhiệm vụ nhập hàng');
  const lab = page.locator('label').filter({ hasText: 'Số văn bản căn cứ' }).first();
  const grp = lab.locator('xpath=ancestor::div[.//*[@role="combobox"]][1]');
  await grp.locator('[role=combobox], .p-select').first().click();
  await page.waitForTimeout(800);
  await page.locator('.p-select-overlay input, .p-select-filter, input[role=searchbox]').first().fill('T371');
  await page.waitForTimeout(1500);
  await page.locator('[role=option], .p-select-option').first().click();
  await page.waitForTimeout(2000);
};
if (require.main === module) (async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await exports.fillHead(page);
  await page.locator('input.p-datepicker-input, p-datepicker input, p-calendar input').first().fill('16/12/2026').catch(e=>console.log('date', e.message.slice(0,100)));
  await page.keyboard.press('Escape');
  await page.locator('textarea').first().fill('T371 PM-2543 giao NV nhap hang LT cho CC KV I');
  await page.getByRole('button', { name: /Thêm dòng/ }).click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: OUT + '/q2.png', fullPage: true });
  console.log((await page.locator('tbody tr').first().innerHTML()).slice(0,2500));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });