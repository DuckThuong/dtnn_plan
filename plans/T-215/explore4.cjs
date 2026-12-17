const {login}=require('./lib.cjs');
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37570',{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(5000);
 const dp=page.locator('input.p-datepicker-input:not([disabled])'); console.log('DPN',await dp.count(), JSON.stringify(await dp.evaluateAll(a=>a.map(e=>e.value))));
 await dp.nth(1).fill('11/12/2026'); await page.keyboard.press('Tab');

 await page.locator('#BASIS_CONTENT').fill('E2E-261211 căn cứ QĐ điều chuyển nội bộ 12/QĐ-CC-KV3');
 const tbl=page.locator('table',{has:page.locator('th',{hasText:'Thành tiền'})}).first();
 const heads=await tbl.locator('thead th').allInnerTexts();
 const ix=(re)=>heads.findIndex(h=>re.test(h.trim()));
 const row=tbl.locator('tbody tr').first();
 const qty=row.locator('td').nth(ix(/Số lượng/)).locator('input').first();
 await qty.click(); await qty.fill('10'); await page.keyboard.press('Tab');
 const pc=row.locator('td').nth(ix(/^Đơn giá/));
 await pc.scrollIntoViewIfNeeded();
 console.log('CELL',(await pc.innerHTML()).slice(0,1500)); console.log('ROWTXT',JSON.stringify(await row.locator('td').allInnerTexts()));
 console.log('OPTS',JSON.stringify(await page.locator('li[role=option], .p-select-option').allInnerTexts()));
 await page.screenshot({path:'anh/_lnk-gia.png'});
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});



