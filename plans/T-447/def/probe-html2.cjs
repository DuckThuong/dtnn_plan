module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + '/document-management/create', { waitUntil: 'domcontentloaded' });
  await page.getByText('Loại hàng', { exact: false }).first().waitFor({ timeout: 180000 }); await page.waitForTimeout(6000);
  const h = await page.evaluate(() => { const l=[...document.querySelectorAll('label')].find(x=>/Nhập\/Xuất/.test(x.innerText)); let e=l.parentElement; return e.outerHTML.replace(/<!--container-->/g,'').slice(0,1500); });
  log('HTML', h);
};
