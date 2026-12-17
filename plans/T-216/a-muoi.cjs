module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=MUOI&method=NHAP_DCNB&treeRoot=37338', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(10000);
  await h.shot('lnk-muoi-02');
  console.log((await page.evaluate(() => document.body.innerText.replace(/\s+/g,' '))).slice(300,1700));
  console.log(await page.evaluate(() => [...document.querySelectorAll('input,textarea')].map((e,i)=>i+':'+(e.value||'')+(e.disabled?'[dis]':'')).join(' | ')));
};
