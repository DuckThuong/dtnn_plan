module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  const t = (x) => page.getByText(x, { exact: true }).first();
  await t('Quản lý nhập hàng').waitFor({ timeout: 180000 }); await page.waitForTimeout(3000);
  for (const x of ['Quản lý nhập hàng', 'Nhập hàng', 'Vật tư', 'Điều chuyển nội bộ']) { await t(x).click(); await page.waitForTimeout(3500); }
  await page.waitForTimeout(6000);
  log('URL', page.url().replace(BASE,''));
  log('MAIN BUTTONS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('main button, .content button, cmm-table button, [class*=toolbar] button, [class*=header] button')].map(b => (b.innerText||b.getAttribute('aria-label')||b.title||'').trim()).filter(Boolean).slice(0,40))));
  log('ALL btn w/ Thêm/Tạo', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('button,a,[role=button]')].map(b => (b.innerText||b.getAttribute('aria-label')||b.title||'').trim()).filter(s => /Thêm|Tạo|Lập|Mới/i.test(s)))));
  await page.screenshot({ path: __dirname + '/probe-list2.png' });
};
