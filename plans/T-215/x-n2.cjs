const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/37338?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_DCNB',{waitUntil:'domcontentloaded'});
 await page.waitForTimeout(7000);
 await page.getByText('Lệnh nhập kho',{exact:true}).first().click({button:'right'}); await page.waitForTimeout(1500); console.log('MENU',JSON.stringify(await page.locator('[role=menuitem], .p-contextmenu li, .p-menu li').allInnerTexts()));
 await page.waitForTimeout(7000);
 console.log('URL',page.url());
 await page.screenshot({path:'anh/x-lnk-tu-cay.png'});
 const tbl=page.locator('table',{has:page.locator('th',{hasText:'Thành tiền'})}).first();
 console.log('ROWS',JSON.stringify((await tbl.locator('tbody tr').allInnerTexts()).map(s=>s.replace(/\s+/g,' ').slice(0,300))));
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});

