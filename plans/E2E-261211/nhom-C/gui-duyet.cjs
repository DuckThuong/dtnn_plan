const { open, OUT } = require('./lib.cjs'); const path=require('path');
(async()=>{ const {b,page,BASE}=await open('DTNN_ADMIN');
 try{ await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT/37750?docCode=BBXNKL&mode=view&goods=LT&method=NHAP_DTHAU&treeRoot=21813',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(9000);
 
 await page.locator('button').filter({hasText:/Gửi duyệt/}).first().click(); await page.waitForTimeout(3000);
 await page.screenshot({path:path.join(OUT,'pm2004-03-popup-gui-duyet.png')});
 const d=page.locator('.p-dialog'); await d.locator('input[type=file]').setInputFiles(path.join(__dirname,'goc','ky-ngoai-e2e-261211-c.pdf')); await page.waitForTimeout(2500); await page.screenshot({path:path.join(OUT,'pm2004-03b-sau-upload.png')}); await d.locator('input[placeholder="dd/mm/yyyy"]').click(); await page.waitForTimeout(800); await page.locator('.p-datepicker-panel td:not(.p-datepicker-other-month) span').filter({ hasText: /^11$/ }).first().click(); await page.waitForTimeout(800);  await page.screenshot({path:path.join(OUT,'pm2004-04-popup-da-dien.png')}); await d.locator('button[type=submit]').click(); await page.waitForTimeout(9000); await page.screenshot({path:path.join(OUT,'pm2004-05-sau-gui-duyet.png')}); console.log('URL',page.url());
 }finally{await b.close();}})().catch(e=>{console.error('LOI',e.message);process.exit(1)});





