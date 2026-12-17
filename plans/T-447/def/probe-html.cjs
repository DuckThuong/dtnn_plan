module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=QDNH&goods=VT&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(20000);
  const h = await page.evaluate(() => { const l=[...document.querySelectorAll('label')].find(x=>/Cấp đơn vị ban hành/.test(x.innerText)); let e=l; for(let i=0;i<3&&e.parentElement;i++) e=e.parentElement; return e.outerHTML.slice(0,1800); });
  log('HTML', h);
};
