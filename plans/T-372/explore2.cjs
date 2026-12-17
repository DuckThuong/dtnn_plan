const { login, OUT } = require('./lib.cjs');
(async () => {
  const { b, page, WEB } = await login({ user: 'luong_chicuc1', pass: 'luong_chicuc1' });
  await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT?goods=LT&method=NHAP_DTHAU', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(5000);
  const main = await page.evaluate(() => [...document.querySelectorAll('main button, main a, .p-button, [role=tab], [role=button]')].map(a => (a.textContent || '').trim().replace(/\s+/g,' ') + '|' + (a.getAttribute('title')||'') + '|' + (a.getAttribute('aria-label')||'')+'|'+(a.getAttribute('href')||'')).filter(x => x.length > 3 && x.length < 140));
  console.log(main.slice(0, 60).join('\n'));
  await page.screenshot({ path: OUT + '/ds-qd.png' });
  await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
