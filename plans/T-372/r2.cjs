const { login, OUT, WEB } = require('./ui.cjs');
const { fillHead } = require('./q2.cjs');
(async () => {
  const { b, page } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  const net = [];
  page.on('response', async (r) => { const q = r.request(); if (['POST','PUT'].includes(q.method()) && /document|doc/i.test(r.url())) { let t=''; try{ t=(await r.text()).slice(0,300);}catch{} net.push(q.method()+' '+r.url().replace(WEB,'')+' '+r.status()+' '+t); } });
  await fillHead(page);
  await page.locator('input.p-datepicker-input, p-datepicker input, p-calendar input').first().fill('16/12/2026');
  await page.keyboard.press('Escape');
  await page.locator('textarea').first().fill('T372 PM-2543 giao NV nhap hang LT cho CC KV I (Diem kho Phuc Ly)');
  await page.getByRole('button', { name: /Thêm dòng/ }).click();
  await page.waitForTimeout(1500);
  const cells = page.locator('tbody tr').first().locator('[role=combobox]');
  await cells.nth(0).click(); await page.waitForTimeout(800);
  await page.locator('[role=option]').filter({ hasText: 'Điểm kho Phúc Lý' }).first().click();
  await page.waitForTimeout(2500);
  await page.locator('tbody tr').first().locator('input').last().fill('500000');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(800);
  await page.screenshot({ path: OUT + '/r2-truoc-luu.png', fullPage: true });
  await page.locator('button').filter({ hasText: 'Lưu' }).filter({ hasNotText: 'gửi trình' }).last().click();
  await page.waitForTimeout(5000);
  await page.screenshot({ path: OUT + '/r2-sau-luu.png', fullPage: true });
  console.log('URL', page.url().replace(WEB,''));
  console.log(net.join('\n'));
  console.log((await page.locator('.p-toast, .p-message, [role=alert]').allInnerTexts()).join(' | ').slice(0,500));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });

