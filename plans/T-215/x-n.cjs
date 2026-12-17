const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/37338?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_DCNB',{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForSelector('cdtnn-process-tree-panel',{timeout:30000}); await page.waitForTimeout(5000);
 const n=page.locator('cdtnn-process-tree-panel').getByText('Lệnh nhập kho',{exact:true}).first();
 await n.click(); await page.waitForTimeout(7000);
 console.log('URL',page.url().replace(WEB,''));
 await page.screenshot({path:'anh/x-lnk-tu-cay.png'});
 console.log('BTN',JSON.stringify((await page.locator('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean)));
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
