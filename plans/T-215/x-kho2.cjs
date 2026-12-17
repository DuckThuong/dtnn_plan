const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=MUOI&method=NHAP_DCNB&treeRoot=37390',{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(8000);
 const g=page.locator('div.cmm-form-group').filter({has:page.locator('label',{hasText:'Đơn vị/vị trí lưu kho'})}).first();
 await g.evaluate(e=>e.scrollIntoView({block:'center'})); await page.waitForTimeout(800);
 console.log('KHO html',(await g.innerHTML()).slice(0,500));
 await page.screenshot({path:'anh/x-kho.png'}); console.log('BTNS',(await g.locator('button, i, svg').count()), (await g.innerHTML()).replace(/<!--.*?-->/g,'').slice(300,1500)); await page.waitForTimeout(2000);
 console.log('KHO opts',JSON.stringify((await page.locator('[role=option]').allInnerTexts()).slice(0,15)));
 await page.screenshot({path:'anh/x-kho.png'});
 await b.close();
})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});

