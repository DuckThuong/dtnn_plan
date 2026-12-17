const { login, OUT } = require('./lib.cjs');
(async () => {
  const { b, page, WEB } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(6000);
  await page.screenshot({ path: OUT + '/nhap-hang-home.png' });
  console.log(page.url().replace(WEB, ''));
  const txt = await page.evaluate(() => document.body.innerText.slice(0, 3000));
  console.log(txt);
  const btns = await page.evaluate(() => [...document.querySelectorAll('button, a')].map(a => (a.textContent || '').trim().replace(/\s+/g,' ') + '|' + (a.getAttribute('href')||'')).filter(x => x.length > 2 && x.length < 120));
  console.log(btns.slice(0, 120).join('\n'));
  await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
