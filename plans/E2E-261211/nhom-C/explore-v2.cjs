const { open, OUT } = require('./lib.cjs'); const path=require('path');
(async()=>{ const {b,page,BASE}=await open('DEV_ACC_LUONG_CHICUC2');
 try{
  const root=process.argv[2]||'37181', m=process.argv[3]||'NHAP_DCNB', g=process.argv[4]||'LT';
  await page.goto(BASE+`/document-dynamic/menu/NHAP_HANG_QT/create?docCode=BBXNKL&treeNode=chi-cuc-1-sp_BBXNKL&goods=${g}&method=${m}&treeRoot=${root}`,{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(12000);
  await page.screenshot({path:path.join(OUT,'v2-explore-'+root+'.png'),fullPage:true});
  console.log(page.url()); console.log((await page.locator('label').allInnerTexts()).join(' | '));
 }finally{await b.close();}})().catch(e=>{console.error('LOI',e.message);process.exit(1)});
