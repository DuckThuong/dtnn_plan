module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  const t = (x) => page.getByText(x, { exact: true }).first();
  await t('Căn cứ quản lý hàng').waitFor({ timeout: 180000 }); await page.waitForTimeout(3000);
  await t('Căn cứ quản lý hàng').click(); await page.waitForTimeout(5000);
  log('URL', page.url().replace(BASE,''));
  log('TEXT', (await page.locator('body').innerText()).replace(/\n+/g,' | ').slice(0,1800));
  log('btn', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button,a,[role=button]')].map(b => (b.innerText||b.getAttribute('aria-label')||b.title||'').trim()).filter(s => /Thêm|Tạo|Lập|Mới/i.test(s)))));
  await page.screenshot({ path: __dirname + '/probe-canCu.png' });
};
