module.exports = async (page, h) => {
  for (const root of (process.env.ROOTS||'').split(',')) {
    let rem=[];
    const f = async (r)=>{ if(r.url().includes('field-options')){ const t=await r.text().catch(()=>''); const m=t.match(/REMAIN[^}]{0,120}/g); if(m) rem.push(...m.slice(0,2)); } };
    page.on('response', f);
    await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=' + root, { waitUntil: 'networkidle' }).catch(()=>{});
    await page.waitForTimeout(9000);
    page.off('response', f);
    const t = await page.evaluate(() => { const m=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+50 && getComputedStyle(e).overflowY!='visible')[0]; return m? m.innerText.replace(/\s+/g,' ').slice(0,900):''; });
    console.log('ROOT', root, '\n', t, '\n REM', rem.slice(0,2).join(' ; '));
  }
};
