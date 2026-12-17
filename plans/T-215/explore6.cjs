const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37570',{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(8000);
 await page.getByText('QĐ điều chuyển nội bộ Chi cục',{exact:false}).first().click();
 await page.waitForTimeout(6000);
 console.log('URL',page.url());
 console.log('BTN',JSON.stringify((await page.locator('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean)));
 await page.screenshot({path:'anh/_qd-noibo.png'});
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
