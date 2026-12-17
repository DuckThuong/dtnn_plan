const {login}=require('./lib.cjs');
const SAVE=process.env.SAVE==='1';
async function setDate(page,label,val){
  const inp=page.locator("label",{hasText:label}).locator("xpath=..").locator("input").first();
  await inp.click(); await page.keyboard.type(val,{delay:40}); await page.keyboard.press('Escape'); await page.keyboard.press('Tab'); await page.waitForTimeout(400);
}
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 page.on('response',async r=>{ if(r.request().method()!=='GET'&&!/token|field-options/.test(r.url())){ let t=''; try{t=(await r.text()).slice(0,800);}catch(e){} console.log('NET',r.request().method(),r.url().replace(WEB,''),r.status(),t);} });
 await page.goto(WEB+'/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=MUOI&method=NHAP_DCNB&treeRoot=37390',{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(8000);
 await setDate(page,'Có giá trị đến hết ngày','31/12/2026');
 await page.locator('#BASIS_CONTENT').fill('E2E-261211 căn cứ QĐ điều chuyển nội bộ 07/QĐ-CC-KV3');
 const g=page.locator('div.cmm-form-group').filter({has:page.locator('label',{hasText:'Đơn vị/vị trí lưu kho'})}).first();
 await g.evaluate(e=>e.scrollIntoView({block:'center'}));
 await g.locator('.p-treeselect-dropdown').click(); await page.waitForTimeout(2500);
 console.log('KHO',JSON.stringify((await page.locator('.p-tree-node-content, .p-treenode-content').allInnerTexts()).slice(0,20)));
 await page.screenshot({path:'anh/x-kho-open.png'});
 await b.close();
})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
