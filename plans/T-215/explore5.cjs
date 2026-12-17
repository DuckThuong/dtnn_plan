const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37570',{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(8000);
 console.log(JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('label')].map(l=>{const c=l.parentElement; const i=c.querySelector('input,textarea'); return {l:l.innerText.trim().slice(0,30), tag:i?i.tagName:null, cls:i?i.className.toString().slice(0,50):'', d:i?i.disabled:null, v:i?i.value:null, comp:[...c.querySelectorAll('*')].map(e=>e.tagName).filter(t=>t.startsWith('P-')||t.startsWith('APP')||t.startsWith('CMM')).join(',')}}))));
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
