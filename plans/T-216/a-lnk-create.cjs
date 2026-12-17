module.exports = async (page, h) => {
  for (const root of (process.env.ROOTS||'').split(',')) {
    await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=' + root, { waitUntil: 'networkidle' }).catch(()=>{});
    await page.waitForTimeout(7000);
    await h.shot('lnk-create-root' + root);
    const t = await page.evaluate(() => [...document.querySelectorAll('input,select,textarea')].map(e => (e.getAttribute('formcontrolname')||e.name||e.placeholder||e.type)+'='+(e.value||'')+(e.disabled?'[dis]':'')).slice(0,40).join(' | '));
    console.log(root, page.url().replace(h.BASE,''), '\n', t);
  }
};
