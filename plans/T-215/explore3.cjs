const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37570',{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(5000);
 const info=await page.evaluate(()=>[...document.querySelectorAll('input,textarea,p-select,p-datepicker,p-inputnumber,p-multiselect')].map(e=>({t:e.tagName,id:e.id||'',n:e.getAttribute('name')||e.getAttribute('formcontrolname')||'',ph:e.getAttribute('placeholder')||'',v:e.value||'',cls:(e.className||'').toString().slice(0,40)})));
 console.log(JSON.stringify(info));
 const th=await page.evaluate(()=>[...document.querySelectorAll('th')].map(e=>e.innerText.trim()));
 console.log('TH',JSON.stringify(th));
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
