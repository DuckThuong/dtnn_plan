const { login, OUT, WEB, dump, pick, options } = require('./ui.cjs');
(async () => {
  const acc = process.argv[2] || 'giamsat_luong';
  const { b, page } = await login({ user: acc, pass: acc });
  await page.goto(WEB + '/document-management/create', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(3000);
  await pick(page, 'Loại hàng', 'Lương thực');
  await pick(page, 'Hình thức', 'Nhập theo kế hoạch');
  for (const pl of ['Công văn', 'Quyết định', 'Tờ trình']) {
    await pick(page, 'Phân loại', pl);
    console.log(acc, pl, '-> Loại văn bản:', await options(page, 'Loại văn bản'));
  }
  await b.close();
})().catch((e) => { console.log('ERR', e.message); process.exit(1); });
