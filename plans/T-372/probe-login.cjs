const { login, OUT } = require('./lib.cjs');
(async () => {
  const acc = process.argv[2];
  const { b, page, WEB } = await login({ user: acc, pass: acc });
  console.log('URL sau login:', page.url().replace(WEB, ''));
  await page.screenshot({ path: OUT + '/home-' + acc + '.png' });
  const menus = await page.evaluate(() => [...document.querySelectorAll('a')].map(a => a.textContent.trim() + ' -> ' + a.getAttribute('href')).filter(x => x.length > 6).slice(0, 80));
  console.log(menus.join('\n'));
  await b.close();
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
