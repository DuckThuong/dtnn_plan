const { login, OUT, WEB, dump, pick, options } = require('./ui.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await page.goto(WEB + '/document-management/create', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(3000);
  await pick(page, 'Loại hàng', 'Lương thực');
  await pick(page, 'Hình thức', 'Nhập theo kế hoạch');
  await pick(page, 'Phân loại', 'Quyết định');
  await pick(page, 'Loại văn bản', 'giao nhiệm vụ nhập hàng');
  console.log('Căn cứ options:', (await options(page, 'Số văn bản căn cứ')).slice(0, 15));
  console.log((await dump(page)).join('\n'));
  await page.screenshot({ path: OUT + '/x4.png', fullPage: true });
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
