module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT?goods=VT&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(20000);
  log('URL', page.url().replace(BASE,''));
  log('BUTTONS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button,a')].map(b => (b.innerText||b.getAttribute('aria-label')||b.title||'').trim()).filter(Boolean).slice(0,60))));
  log('TEXT', (await page.locator('main, body').first().innerText()).replace(/\n+/g,' | ').slice(-900));
  await page.screenshot({ path: __dirname + '/probe-list.png' });
};
