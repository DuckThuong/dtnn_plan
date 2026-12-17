module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(8000);
  const t = await page.evaluate(() => {
    const els=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+50 && getComputedStyle(e).overflowY!='visible');
    const m=els.sort((a,b)=>b.scrollHeight-a.scrollHeight)[0]; return m? m.innerText:'';
  });
  console.log(t.slice(0,3500));
  const scr = await page.evaluate(() => { const els=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+50 && getComputedStyle(e).overflowY!='visible'); return els.map(e=>e.tagName+'.'+e.className.toString().slice(0,60)+' '+e.scrollHeight+'/'+e.clientHeight); });
  console.log(JSON.stringify(scr));
};
