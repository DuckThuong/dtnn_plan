const { open, OUT } = require('./lib.cjs'); const path=require('path');
const grp = (page, label) => page.locator('div.cmm-form-group').filter({ has: page.locator('label', { hasText: new RegExp('^\\s*' + label + '\\s*\\*?\\s*$') }) }).first();
(async()=>{ const {b,page,BASE}=await open('DEV_ACC_LUONG_CHICUC2');
 try{
  await page.goto(BASE+`/document-dynamic/menu/NHAP_HANG_QT/create?docCode=BBXNKL&treeNode=chi-cuc-1-sp_BBXNKL&goods=LT&method=NHAP_DCNB&treeRoot=37181`,{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(12000);
  for (const l of ['Số hợp đồng dịch vụ','Bên A — Họ tên','Bên B — Nhà thầu cung cấp dịch vụ']) {
    const g=grp(page,l); await g.scrollIntoViewIfNeeded(); await g.locator('.p-select, [role=combobox]').first().click(); await page.waitForTimeout(1500);
    console.log(l,'=>',JSON.stringify(await page.locator('[role=option]').allInnerTexts())); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  }
  const g=grp(page,'Đơn vị/vị trí lưu kho'); await g.scrollIntoViewIfNeeded(); await g.locator('.p-treeselect, p-treeselect, .p-select, .cmm-tree-select').first().click(); await page.waitForTimeout(2500);
  console.log('KHO', JSON.stringify(await page.locator('.p-tree-node-label, .p-treenode-label, [role=treeitem]').allInnerTexts()));
 }finally{await b.close();}})().catch(e=>{console.error('LOI',e.message);process.exit(1)});
