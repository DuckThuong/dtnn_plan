'use strict';
// PM-1239 (chỉ đọc): node TBGH ở nhánh 03/QĐ-CC-KV3 đã Kết thúc. Không bấm Sửa/Gửi/Xóa/Lưu.
const path=require('path');const {open}=require('./lib.cjs');const OUT=path.join(__dirname,'anh');
(async()=>{const {b,page,blocked,BASE}=await open();
await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT/37342?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_DCNB&returnUrl=%2Fdocument-dynamic%2Fmenu%2FNHAP_HANG_QT%3Fgoods%3DMUOI%26method%3DNHAP_DCNB%26tab%3Dgrp_KHU_VUC',{waitUntil:'networkidle'}).catch(()=>{});
await page.waitForSelector('cdtnn-process-tree-panel',{timeout:30000});await page.waitForTimeout(6000);
await page.screenshot({path:path.join(OUT,'pm1239-1-cay-nhanh-ket-thuc.png')});
const n=page.locator('cdtnn-process-tree-panel').getByText('Thông báo giao hàng',{exact:true}).first();
await n.click();await page.waitForTimeout(6000);
await page.screenshot({path:path.join(OUT,'pm1239-2-node-tbgh-danh-sach.png')});
console.log('url',page.url().replace(BASE,''));
const info=await page.evaluate(()=>{const rows=[...document.querySelectorAll('table tbody tr')].map(r=>({cells:[...r.children].map(c=>c.innerText.replace(/\s+/g,' ').trim()).slice(0,8),icons:[...r.querySelectorAll('button i, button span.pi, button')].map(e=>(e.className||'').toString().match(/pi-[a-z-]+/)?.[0]||e.getAttribute('title')||e.getAttribute('aria-label')||'').filter(Boolean)}));return rows});
console.log(JSON.stringify(info));
// chuột phải node TBGH trên cây
await n.click({button:'right'});await page.waitForTimeout(1500);
console.log('ctxmenu items',JSON.stringify(await page.locator('.p-contextmenu, .p-menu-overlay, [role=menu]').allInnerTexts()));
await page.screenshot({path:path.join(OUT,'pm1239-3-chuot-phai-node-tbgh.png')});
console.log('blocked',blocked.length);await b.close();})().catch(e=>{console.error('LOI',e.message);process.exit(1)});
