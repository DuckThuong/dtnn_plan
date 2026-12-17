const {login}=require('./lib.cjs');
const G=process.env.G||'MUOI', R=process.env.R||'37338';
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 const u=`/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=${G}&method=NHAP_DCNB&treeRoot=${R}`;
 await page.goto(WEB+u,{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(8000);
 const grp=(l)=>page.locator('div.cmm-form-group').filter({has:page.locator('label',{hasText:l})}).first();
 for(const l of ['Số QĐ điều chuyển','Số hợp đồng']){
  await grp(l).locator('.p-select,[role=combobox]').first().click(); await page.waitForTimeout(2000);
  console.log(l,JSON.stringify(await page.locator('[role=option]').allInnerTexts()));
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
 }
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
