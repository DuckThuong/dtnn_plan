const { open, OUT } = require('./lib.cjs'); const path=require('path');
(async()=>{ const {b,page,BASE}=await open('DTNN_ADMIN');
 try{ await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT/37750?docCode=BBXNKL&mode=view&goods=LT&method=NHAP_DTHAU&treeRoot=21813',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(9000);
 await page.locator('button').filter({hasText:/^\s*Chỉnh sửa\s*$/}).first().click(); await page.waitForTimeout(7000);
 await page.getByRole('button',{name:/Thêm dòng/}).nth(1).click(); await page.waitForTimeout(1500);
 console.log(await page.evaluate(()=>Array.from(document.querySelectorAll('input[type=file], table input, table button')).map(e=>e.tagName+'|'+e.type+'|'+(e.innerText||'').trim()+'|'+(e.getAttribute('accept')||'')).join('\n')));
 await page.screenshot({path:path.join(OUT,'pm2004-00-explore.png')});
 }finally{await b.close();}})();
