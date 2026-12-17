const { open } = require('./lib.cjs');
(async () => {
  const { b, page, blocked, BASE } = await open();
  await page.goto(BASE + `/document-dynamic/menu/NHAP_HANG_QT?goods=LT&method=NHAP_DCNB`, { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(4000);
  await page.locator('table tbody tr').nth(0).locator('button:has(.pi-eye)').click();
  await page.waitForTimeout(7000);
  console.log(page.url());
  const info = await page.evaluate(() => {
    const h = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /TIẾN TRÌNH NHẬP HÀNG/i.test(e.innerText || ''));
    let p = h; for (let i = 0; i < 6 && p; i++) { p = p.parentElement; }
    const chain = []; let q = h; for (let i = 0; i < 8 && q; i++) { chain.push(q.tagName + '.' + q.className.toString().slice(0, 60) + ' len=' + (q.innerText || '').length); q = q.parentElement; }
    return chain;
  });
  console.log(info.join('\n'));
  await page.screenshot({ path: 'ex3.png' });
  await b.close();
})();
