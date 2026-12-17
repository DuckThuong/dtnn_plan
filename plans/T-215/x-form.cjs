const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=MUOI&method=NHAP_DCNB&treeRoot=37390',{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(8000);
 const gs=page.locator('div.cmm-form-group');
 const n=await gs.count();
 for(let i=0;i<n;i++){ const g=gs.nth(i); const l=(await g.locator('label').first().innerText().catch(()=>'')).trim(); const dis=await g.locator('.p-disabled, input[disabled], textarea[disabled]').count(); console.log(i,l,'| disabled:',dis); }
 const sel=async(l)=>{ const g=page.locator('div.cmm-form-group').filter({has:page.locator('label',{hasText:l})}).first(); await g.scrollIntoViewIfNeeded(); await g.locator('.p-select,[role=combobox]').first().click({force:true}); await page.waitForTimeout(2000); console.log(l,JSON.stringify((await page.locator('[role=option]').allInnerTexts()).slice(0,15))); await page.keyboard.press('Escape'); await page.waitForTimeout(500); };
 for(const l of ['Số hợp đồng','Đơn vị/vị trí lưu kho','Nhà cung cấp']) await sel(l).catch(e=>console.log(l,'ERR',e.message.slice(0,80)));
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
