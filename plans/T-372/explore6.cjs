const { login, OUT, WEB, dump, pick, options } = require('./ui.cjs');
const { envv } = require('./lib.cjs');
(async () => {
  const { b, page } = await login({ user: envv('DTNN_ADMIN_USER'), pass: envv('DTNN_ADMIN_PASSWORD') });
  await page.goto(WEB + '/document-management/create', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(3000);
  await pick(page, 'Loại hàng', 'Lương thực');
  await pick(page, 'Hình thức', 'Nhập theo kế hoạch');
  for (const pl of ['Công văn', 'Quyết định']) {
    await pick(page, 'Phân loại', pl);
    console.log('admin', pl, '-> Loại văn bản:', await options(page, 'Loại văn bản'));
  }
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
