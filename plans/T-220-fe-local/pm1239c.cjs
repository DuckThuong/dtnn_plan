'use strict';
// PM-1239 (chỉ đọc): TBGH Dự thảo trên cây nhánh 03/QĐ-CC-KV3 đã Kết thúc. Không bấm Sửa/Gửi/Xóa/Lưu.
const path=require('path');const {open}=require('./lib.cjs');const OUT=path.join(__dirname,'anh');
(async()=>{const {b,page,blocked,BASE}=await open();
await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT/37342?docCode=QDNH&mode=view&goods=MUOI&method=NHAP_DCNB&returnUrl=%2Fdocument-dynamic%2Fmenu%2FNHAP_HANG_QT%3Fgoods%3DMUOI%26method%3DNHAP_DCNB%26tab%3Dgrp_KHU_VUC',{waitUntil:'networkidle'}).catch(()=>{});
await page.waitForSelector('cdtnn-process-tree-panel',{timeout:30000});await page.waitForTimeout(6000);
const T=page.locator('cdtnn-process-tree-panel');
await T.getByText('Thông báo giao hàng',{exact:true}).first().click();await page.waitForTimeout(4000);
await page.evaluate(()=>{document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+50&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)&&e.closest('cdtnn-process-tree-panel'))e.scrollTop=e.scrollHeight})});await page.waitForTimeout(1000);
const txt=await T.innerText();console.log(JSON.stringify(txt.split('\n').map(s=>s.trim()).filter(Boolean).slice(10,60)));
const dt=T.getByText(/Dự thảo/).first();console.log('dt',await T.getByText(/Dự thảo/).count());
await dt.scrollIntoViewIfNeeded().catch(()=>{});await page.waitForTimeout(800);
await page.screenshot({path:path.join(OUT,'pm1239-4-cay-tbgh-du-thao.png')});
await dt.click({button:'right'});await page.waitForTimeout(1500);
console.log('ctx',JSON.stringify(await page.locator('.p-contextmenu, [role=menu]').allInnerTexts()));
await page.screenshot({path:path.join(OUT,'pm1239-5-chuot-phai-tbgh-du-thao.png')});
await page.keyboard.press('Escape');
await dt.click();await page.waitForTimeout(7000);
await page.screenshot({path:path.join(OUT,'pm1239-6-chi-tiet-tbgh-du-thao.png')});
console.log('url',page.url().replace(BASE,''));
console.log('buttons',JSON.stringify((await page.locator('button:visible').allInnerTexts()).map(s=>s.trim()).filter(Boolean)));
console.log('blocked',blocked.length);await b.close();})().catch(e=>{console.error('LOI',e.message);process.exit(1)});

