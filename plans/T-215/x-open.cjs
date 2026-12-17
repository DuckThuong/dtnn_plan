const {login}=require('./lib.cjs');
const G=process.env.G||'LT', R=process.env.R||'37338', DC=process.env.DC||'LNK';
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 const u=`/document-dynamic/menu/NHAP_HANG_QT/create?docCode=${DC}&treeNode=chi-cuc-1-sp_${DC}&goods=${G}&method=NHAP_DCNB&treeRoot=${R}`;
 await page.goto(WEB+u,{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(8000);
 await page.screenshot({path:`anh/x-${DC}-${G}-${R}.png`});
 const tbl=page.locator('table',{has:page.locator('th',{hasText:'Thành tiền'})}).first();
 console.log('HEADS',JSON.stringify((await tbl.locator('thead th').allInnerTexts()).map(s=>s.trim())));
 console.log('ROWS',JSON.stringify((await tbl.locator('tbody tr').allInnerTexts()).map(s=>s.replace(/\s+/g,' ').slice(0,300))));
 console.log('TOAST',JSON.stringify(await page.locator('.p-toast-message, .p-message').allInnerTexts()));
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
