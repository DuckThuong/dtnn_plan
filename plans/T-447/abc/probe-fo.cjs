module.exports = async ({ page, log, BASE }) => {
  page.on('response', async r => { if (/field-options\/batch/.test(r.url())) { let b=''; try{b=(await r.text()).slice(0,1800);}catch{} log('FO', r.status(), r.request().postData()?.slice(0,600), '=>', b); } });
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=QDNH&goods=MUOI&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
  await page.getByText('Cấp đơn vị ban hành').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(15000);
};
