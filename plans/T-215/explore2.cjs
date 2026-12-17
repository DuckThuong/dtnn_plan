const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37570',{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(5000);
 await page.evaluate(()=>{document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+50&&/(auto|scroll)/.test(getComputedStyle(e).overflowY))e.scrollTop=e.scrollHeight;});});
 await page.waitForTimeout(1500);
 await page.screenshot({path:'anh/_lnk-form-cuoi.png'});
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
