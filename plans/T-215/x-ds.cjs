const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT?goods=MUOI&method=NHAP_DCNB',{waitUntil:'domcontentloaded'});
 await page.waitForTimeout(7000);
 await page.screenshot({path:'anh/x-ds-muoi.png'});
 const t=page.getByText('02/QĐ-CC-KV3',{exact:true});
 console.log('cnt',await t.count());
 if(await t.count()){ await t.first().click(); await page.waitForTimeout(6000); console.log('URL',page.url()); await page.screenshot({path:'anh/x-qd02.png'});
  console.log('BTN',JSON.stringify((await page.locator('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean)));}
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
