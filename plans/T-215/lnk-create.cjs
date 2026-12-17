const {login}=require('./lib.cjs');
const URL_='/document-dynamic/menu/NHAP_HANG_QT/create?docCode=LNK&treeNode=chi-cuc-1-sp_LNK&goods=VT&method=NHAP_DCNB&treeRoot=37570';
async function setDate(page,label,val){
  const inp=page.locator("label",{hasText:label}).locator("xpath=..").locator("input").first();
  await inp.click(); await page.keyboard.type(val,{delay:40}); await page.keyboard.press('Escape'); await page.keyboard.press('Tab');
  await page.waitForTimeout(400);
  return await inp.inputValue();
}
(async()=>{
 const {b,page,WEB}=await login('LUONG_CHICUC3');
 page.on('response',async r=>{ if(r.request().method()!=='GET'&&!/token|field-options/.test(r.url())){ let t=''; try{t=(await r.text()).slice(0,1200);}catch(e){} console.log('NET',r.request().method(),r.url().replace(WEB,''),r.status(),t);} });
 await page.goto(WEB+URL_,{waitUntil:'networkidle'}).catch(()=>{});
 await page.waitForTimeout(8000);
 console.log('D2',await setDate(page,'Có giá trị đến hết ngày','31/12/2026'));
 await page.locator('#BASIS_CONTENT').fill('E2E-261211 căn cứ QĐ điều chuyển nội bộ 12/QĐ-CC-KV3');
 const tbl=page.locator('table',{has:page.locator('th',{hasText:'Thành tiền'})}).first();
 const heads=(await tbl.locator('thead th').allInnerTexts()).map(s=>s.trim());
 const row=tbl.locator('tbody tr').first();
 const ix=(re)=>heads.findIndex(h=>re.test(h));
 const qty=row.locator('td').nth(ix(/Số lượng/)).locator('input').first();
 await qty.click(); await qty.fill('10'); await page.keyboard.press('Tab');
 await row.locator('td').nth(ix(/Ghi chú/)).locator('input').first().fill('E2E-261211 LNK ĐCNB');
 await page.waitForTimeout(800);
 await page.screenshot({path:'anh/AC1-LNK-01-lap-moi-form.png'});
 await page.locator('button').filter({hasText:/^\s*Lưu\s*$/}).first().click();
 await page.waitForTimeout(6000);
 console.log('URL',page.url());
 await page.screenshot({path:'anh/AC1-LNK-02-sau-luu.png'});
 console.log('TOAST',JSON.stringify(await page.locator('.p-toast-message, .p-message, [class*=toast]').allInnerTexts()));
 await b.close();
})().catch(e=>{console.log('ERR',e.message);process.exit(1)});





