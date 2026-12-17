const {login}=require('./lib.cjs');
const ID=process.env.ID, G=process.env.G||'LT';
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 page.on('response',async r=>{ if(r.request().method()!=='GET'&&!/token|field-options/.test(r.url())){ let t=''; try{t=(await r.text()).slice(0,600);}catch(e){} console.log('NET',r.request().method(),r.url().replace(WEB,''),r.status(),t);} });
 await page.goto(WEB+`/document-dynamic/menu/NHAP_HANG_QT/${ID}?docCode=QDNH&mode=view&goods=${G}&method=NHAP_DCNB`,{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForSelector('cdtnn-process-tree-panel',{timeout:30000}); await page.waitForTimeout(4000);
 const plus=page.locator('cdtnn-process-tree-panel').locator('.pi-plus-circle, [class*=plus], button').first();
 console.log('plus cnt',await page.locator('cdtnn-process-tree-panel').locator('.pi-plus-circle, [class*=plus], button').count());
 await plus.click(); await page.waitForTimeout(4000);
 await page.screenshot({path:'anh/x-plus-1.png'});
 console.log((await page.locator('cdtnn-process-tree-panel').innerText()).replace(/\n+/g,' | '));
 console.log('DLG'); await page.getByRole('button',{name:'Xác nhận'}).click(); await page.waitForTimeout(8000); await page.screenshot({path:'anh/x-plus-2.png'}); console.log((await page.locator('cdtnn-process-tree-panel').innerText()).replace(/\n+/g,' | ')); console.log('URL',page.url().replace(WEB,''));
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});

