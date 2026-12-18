module.exports = async ({ page, log }) => {
  const out = process.env.OUT;
  await page.waitForTimeout(4000);
  await page.getByText(/C.n c. qu.n l. h.ng/i).first().click();
  await page.waitForTimeout(4000);
  log('URL list', page.url());
  const rows = await page.locator('table tbody tr').count(); log('rows', rows);
  log('row0', (await page.locator('table tbody tr').first().innerText()).replace(/\s+/g,' ').slice(0,200));
  log('btns', JSON.stringify(await page.locator('table tbody tr').first().locator('button,a,i').evaluateAll(e=>e.map(x=>x.tagName+':'+(x.getAttribute('aria-label')||x.className||'').slice(0,60)))));
  await page.screenshot({ path: out + '\\probe.png' });
};
