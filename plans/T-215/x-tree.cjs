const {login}=require('./lib.cjs');
const ID=process.env.ID, G=process.env.G||'MUOI';
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 await page.goto(WEB+`/document-dynamic/menu/NHAP_HANG_QT/${ID}?docCode=QDNH&mode=view&goods=${G}&method=NHAP_DCNB`,{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForSelector('cdtnn-process-tree-panel',{timeout:30000}); await page.waitForTimeout(5000);
 console.log((await page.locator('cdtnn-process-tree-panel').innerText()).replace(/\n+/g,' | '));
 await page.screenshot({path:`anh/x-tree-${ID}.png`});
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
