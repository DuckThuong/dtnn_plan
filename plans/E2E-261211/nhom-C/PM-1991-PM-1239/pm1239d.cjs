'use strict';
// PM-1239 (chỉ đọc): danh sách TBGH (Quản lý nhập hàng › Thông báo giao hàng), Muối·ĐCNB. Không bấm biểu tượng nào.
const path=require('path');const {open}=require('./lib.cjs');const OUT=path.join(__dirname,'anh');
(async()=>{const {b,page,blocked,BASE}=await open();
await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT?goods=MUOI&method=NHAP_DCNB',{waitUntil:'networkidle'}).catch(()=>{});
await page.waitForTimeout(4000);
await page.getByText('Quản lý nhập hàng',{exact:true}).last().click();await page.waitForTimeout(3000);
console.log('tabs',JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('[role=tab]')].map(e=>e.innerText.trim()))));
await page.getByText('Thông báo giao hàng',{exact:true}).first().click();await page.waitForTimeout(6000);
await page.screenshot({path:path.join(OUT,'pm1239-7-danh-sach-tbgh.png')});
const rows=await page.evaluate(()=>[...document.querySelectorAll('table tbody tr')].map(r=>({c:[...r.children].map(c=>c.innerText.replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,7),icons:[...r.querySelectorAll('button')].map(b=>(b.innerHTML.match(/pi-[a-z-]+/)||[b.getAttribute('aria-label')||b.title||''])[0])})));
console.log(JSON.stringify(rows));console.log('blocked',blocked.length);await b.close();})().catch(e=>{console.error('LOI',e.message);process.exit(1)});
