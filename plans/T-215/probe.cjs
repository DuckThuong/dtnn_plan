const {login}=require('./lib.cjs');
(async()=>{
 const {b,page}=await login('LUONG_CHICUC3');
 console.log('URL',page.url());
 await page.screenshot({path:'anh/_probe.png'});
 console.log((await page.locator('a,button').allInnerTexts()).map(s=>s.trim()).filter(Boolean).slice(0,60).join(' | '));
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
