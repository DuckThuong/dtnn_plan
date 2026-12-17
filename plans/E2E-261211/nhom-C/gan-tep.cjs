const { open, OUT } = require('./lib.cjs'); const path=require('path');
(async()=>{ const {b,page,BASE}=await open('DTNN_ADMIN');
 page.on('response', async r=>{ if(r.request().method()!=='GET'&&!/login|token|field-options/.test(r.url())) console.log('RESP',r.request().method(),r.url().replace(/^https?:\/\/[^/]+/,'').split('?')[0],r.status()); });
 try{ await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT/37750?docCode=BBXNKL&mode=view&goods=LT&method=NHAP_DTHAU&treeRoot=21813',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(9000);
 await page.locator('button').filter({hasText:/^\s*Chỉnh sửa\s*$/}).first().click(); await page.waitForTimeout(7000);
 const files=['png','pdf','docx']; await page.waitForTimeout(500);
 for (const ext of files){
  await page.getByRole('button',{name:/Thêm dòng/}).nth(1).click(); await page.waitForTimeout(1200);
  const n = files.indexOf(ext); const row = page.locator('tr', { hasText: 'Chưa có file' }).first();
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), row.locator('button').first().click()]);
  await fc.setFiles(path.join(__dirname,'goc','e2e-261211-c.'+ext)); await page.waitForTimeout(3500);
 }
 await page.getByRole('button',{name:/Thêm dòng/}).nth(1).scrollIntoViewIfNeeded();
 await page.screenshot({path:path.join(OUT,'pm2004-01-dinh-kem-3-tep.png')});
 await page.locator('button').filter({hasText:/^\s*Lưu\s*$/}).first().click(); await page.waitForTimeout(9000);
 await page.screenshot({path:path.join(OUT,'pm2004-02-sau-luu.png')});
 console.log('URL',page.url());
 }finally{await b.close();}})().catch(e=>{console.error('LOI',e.message);process.exit(1)});

