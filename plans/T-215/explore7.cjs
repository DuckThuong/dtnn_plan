const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/create?docCode=QDNH&goods=VT&method=NHAP_DCNB&treeRoot=37570',{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(8000);
 console.log('URL',page.url());
 console.log('LABELS',JSON.stringify(await page.locator('label').allInnerTexts()));
 console.log('BTN',JSON.stringify((await page.locator('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean)));
 await page.screenshot({path:'anh/_qd-new.png',fullPage:false});
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
