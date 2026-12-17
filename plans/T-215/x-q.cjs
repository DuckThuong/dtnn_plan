const {login}=require('./lib.cjs');
const R=process.env.R;
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+`/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=MUOI&method=NHAP_DCNB&treeRoot=${R}`,{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(8000);
 const q=page.locator('div.cmm-form-group').filter({has:page.locator('label',{hasText:'Số QĐ điều chuyển'})}).first();
 console.log('QD txt',(await q.innerText()).replace(/\s+/g,' '),'disabled',await q.locator('.p-disabled').count());
 const g=page.locator('div.cmm-form-group').filter({has:page.locator('label',{hasText:'Đơn vị/vị trí lưu kho'})}).first();
 await g.evaluate(e=>e.scrollIntoView({block:'center'}));
 await g.locator('.p-treeselect-dropdown').click(); await page.waitForTimeout(2500);
 console.log('KHO',(await page.locator('.p-treeselect-panel, .p-treeselect-overlay').allInnerTexts()).join('|').replace(/\s+/g,' ').slice(0,400));
 await page.screenshot({path:`anh/x-r${R}.png`});
 await b.close();
})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
