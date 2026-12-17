module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(12000);
  await page.locator('textarea').first().fill('E2E-261211 LNK VT căn cứ kiểm thử');
  await page.waitForTimeout(3000);
  console.log(await page.evaluate(() => [...document.querySelectorAll('input')].map((e,i)=>i+':'+e.value+(e.disabled?'[dis]':'')).join(' | ')));
  await h.shot('lnk-dbg');
};
