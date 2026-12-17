module.exports = async (page, h) => {
  const ID = process.env.DOCID, TAG = process.env.TAG;
  page.on('response', async (r)=>{ if(r.request().method()!=='GET' && /business-minutes|approval|sign|workflow|task/i.test(r.url()) && !/field-options/.test(r.url())) console.log('RESP', r.request().method(), r.status(), r.url().replace(h.BASE,'').slice(0,110), (await r.text().catch(()=>'')).slice(0,300)); });
  await page.goto(h.BASE + `/document-dynamic/menu/NHAP_HANG_QT/${ID}?docCode=${process.env.DOCCODE||'PNK'}&mode=view&goods=VT&method=NHAP_DCNB&treeRoot=37675`, { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(7000);
  await page.locator('button').filter({hasText:/^\s*Gửi duyệt\s*$/}).first().click();
  await page.waitForTimeout(5000);
  await h.shot(TAG+'-gui-duyet-dialog');
  console.log((await page.evaluate(()=>{ const d=document.querySelector('[role=dialog],.p-dialog'); return d? d.innerText.replace(/\s+/g,' ').slice(0,1500):'no dialog'; })));
};
