const fs=require('fs'), path=require('path');
module.exports = async (page, h) => {
  const ID = process.env.DOCID, DC = process.env.DOCCODE||'PNK', TAG = process.env.TAG||('doc'+ID);
  let n=0;
  page.on('response', async (r)=>{ const u=r.url(); if(/render|preview|pdf/i.test(u) && r.request().method()!=='OPTIONS' && !/\.(js|css)/.test(u)){ try{ const b=await r.body(); const ct=r.headers()['content-type']||''; console.log('RENDER', r.status(), u.replace(h.BASE,'').slice(0,120), ct, b.length); if(/pdf|officedocument/.test(ct)||b.slice(0,4).toString()==='%PDF'){ fs.writeFileSync(path.join(h.out, TAG+'-ban-in-'+(++n)+'.pdf'), b);} }catch(e){} } });
  await page.goto(h.BASE + `/document-dynamic/menu/NHAP_HANG_QT/${ID}?docCode=${DC}&mode=view&goods=VT&method=${process.env.METHOD||'NHAP_DCNB'}&treeRoot=${process.env.ROOT||'37675'}`, { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(8000);
  await h.shot(TAG+'-view');
  const b = page.locator('button').filter({hasText:/Xem văn bản/}).first();
  console.log('xvb count', await b.count());
  if (await b.count()) { await b.click(); await page.waitForTimeout(12000); await h.shot(TAG+'-xem-van-ban'); for (let k=1;k<=3;k++){ await page.evaluate((k)=>{ const els=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+100 && getComputedStyle(e).overflowY!='visible' && e.getBoundingClientRect().left>300 && e.closest('[role=dialog],.p-dialog')); const m=els.sort((a,b)=>b.scrollHeight-a.scrollHeight)[0]; if(m) m.scrollTop = k*(m.clientHeight-40); },k); await page.waitForTimeout(1200); await h.shot(TAG+'-xvb-cuon'+k);} }
  console.log('btns', await page.evaluate(()=>[...document.querySelectorAll('button')].map(e=>e.innerText.trim()).filter(Boolean).join(' | ')));
};

