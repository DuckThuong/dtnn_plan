'use strict';
// PM-1239 (chỉ đọc): cây QĐNH 03/QĐ-CC-KV3 (Muối·ĐCNB, đã Kết thúc) -> node TBGH. Không bấm Sửa/Gửi/Xóa.
const fs=require('fs'),path=require('path');const {open}=require('./lib.cjs');
const OUT=path.join(__dirname,'anh');
const activeChips=(p)=>p.evaluate(()=>[...document.querySelectorAll('button.p-button-rounded')].filter(e=>!e.classList.contains('p-button-outlined')).map(e=>e.innerText.trim()).filter(Boolean));
async function chip(page,t){const b=page.locator('button.p-button-rounded',{hasText:new RegExp('^\\s*'+t+'\\s*$')}).first();if((await b.getAttribute('class')).includes('p-button-outlined'))await b.click();for(let i=0;i<30;i++){if((await activeChips(page)).includes(t))break;await page.waitForTimeout(400)}await page.waitForLoadState('networkidle').catch(()=>{});await page.waitForTimeout(2500)}
(async()=>{const {b,page,blocked,BASE}=await open();
await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT?goods=MUOI&method=NHAP_DCNB',{waitUntil:'networkidle'}).catch(()=>{});
await page.waitForTimeout(3000);await chip(page,'Muối');await chip(page,'Điều chuyển nội bộ');
await page.waitForTimeout(3000);
const rows=await page.evaluate(()=>[...document.querySelectorAll('table tbody tr')].map(r=>[...r.children].map(c=>c.innerText.replace(/\s+/g,' ').trim())));
console.log(JSON.stringify(rows.map((r,i)=>[i,r[1],r[2],r[10]])));
let idx=rows.findIndex(r=>/03\/QĐ-CC-KV3/.test(r[1]));console.log('idx',idx);
if(idx<0){await page.screenshot({path:path.join(OUT,'_pm1239-list.png')});await b.close();return}
await page.locator('table tbody tr').nth(idx).locator('button:has(.pi-eye)').click();
await page.waitForSelector('cdtnn-process-tree-panel',{timeout:20000}).catch(async()=>{await page.screenshot({path:path.join(OUT,'_pm1239-fail.png')});console.log('btns',await page.locator('table tbody tr').nth(idx).locator('button').count(),page.url());throw new Error('no tree')});await page.waitForTimeout(7000);
const tree=await page.evaluate(()=>document.querySelector('cdtnn-process-tree-panel').innerText.split('\n').map(s=>s.trim()).filter(Boolean));
console.log(JSON.stringify(tree));
await page.screenshot({path:path.join(OUT,'pm1239-cay-qd03-kv3.png')});
console.log('url',page.url().replace(BASE,''));
console.log('blocked',blocked.length);await b.close();})().catch(e=>{console.error('LOI',e.message);process.exit(1)});

