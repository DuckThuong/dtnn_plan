module.exports = async ({ page, log, BASE }) => {
  const id = process.env.ID; const reqs = [];
  page.on('request', (r) => { if (/grid-rows|row-source|field-options|options/.test(r.url()) && /STOCKTAKE|grid/i.test(r.url() + (r.postData() || ''))) reqs.push(r.method() + ' ' + r.url().split('/api/')[1]); });
  await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=BCKK_KCL&mode=edit`);
  await page.waitForTimeout(15000);
  const cells = await page.evaluate(() => [...document.querySelectorAll('table tr')].map((tr) => [...tr.querySelectorAll('td,th')].map((c) => (c.querySelector('input')?.value ?? c.textContent).replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ')).filter((t) => /BBKK|Lô|Cộng/.test(t)));
  cells.forEach((c) => log('UIGRID', c.slice(0, 300)));
  log('UIREQ', JSON.stringify(reqs.slice(0, 6)));
  await page.screenshot({ path: `${process.env.OUT}/LOCAL-bc-${id}-mo-du-thao.png`, fullPage: true });
};
