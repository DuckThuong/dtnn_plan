module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/37738?docCode=PNK&mode=view&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(8000);
  await page.locator('text=Nhập hàng vào kho').first().click();
  await page.waitForTimeout(8000);
  console.log('URL', page.url().replace(h.BASE,''));
  await h.shot('nhk-mo');
  console.log((await page.evaluate(() => document.body.innerText.replace(/\s+/g,' '))).slice(0,1800));
  console.log(await page.evaluate(()=>[...document.querySelectorAll('button')].map(e=>e.innerText.trim()).filter(Boolean).join(' | ')));
};
