module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37673', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(10000);
  const dd = page.locator('p-select, p-dropdown, .p-select, .p-dropdown, ng-select').first();
  await dd.click(); await page.waitForTimeout(1500);
  await h.shot('lnk-dd-qd');
  console.log(await page.evaluate(()=>[...document.querySelectorAll('[role=option],li.p-select-option,.ng-option')].map(e=>e.innerText).join(' | ')));
};
