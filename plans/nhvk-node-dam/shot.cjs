'use strict';
// T-251 (chỉ đọc): mở cây QĐNH 15/QĐ-CC-KV3 -> chụp node "Nhập hàng vào kho", bấm node, kiểm class is-doc-filled. Dùng: node shot.cjs <nhan: truoc|sau> [goods]
const fs=require('fs'),path=require('path');const {open}=require('./lib.cjs');
const OUT=path.join(__dirname,'anh');const QD=(process.argv[4]||'15/QĐ-CC-KV3').replace('/','\\/');const SUF=process.argv[4]?'-'+process.argv[4].replace(/[^0-9A-Za-z]/g,''):'';const TAG=process.argv[2]||'sau';const GOODS=(process.argv[3]||'MUOI');
const activeChips=(p)=>p.evaluate(()=>[...document.querySelectorAll('button.p-button-rounded')].filter(e=>!e.classList.contains('p-button-outlined')).map(e=>e.innerText.trim()).filter(Boolean));
async function chip(page,t){const b=page.locator('button.p-button-rounded',{hasText:new RegExp('^\\s*'+t+'\\s*$')}).first();if(!(await b.count()))return;if((await b.getAttribute('class')).includes('p-button-outlined'))await b.click();for(let i=0;i<30;i++){if((await activeChips(page)).includes(t))break;await page.waitForTimeout(400)}await page.waitForLoadState('networkidle').catch(()=>{});await page.waitForTimeout(2500)}
(async()=>{process.env.ACC_PFX='DEV_ACC_LUONG_CHICUC3';const {b,page,blocked,BASE}=await open();
await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT?goods='+GOODS+'&method=NHAP_DCNB',{waitUntil:'networkidle'}).catch(()=>{});
await page.waitForTimeout(3000);await chip(page,({MUOI:'Muối',VT:'Vật tư',LT:'Lương thực'})[GOODS]);await chip(page,'Điều chuyển nội bộ');await page.waitForTimeout(3000);
const rows=await page.evaluate(()=>[...document.querySelectorAll('table tbody tr')].map(r=>[...r.children].map(c=>c.innerText.replace(/\s+/g,' ').trim())));
const idx=rows.findIndex(r=>new RegExp(QD).test(r[1]));console.log('rows',rows.length,'idx',idx,JSON.stringify(rows.map(r=>r[1])));
if(idx<0){await page.screenshot({path:path.join(OUT,'_list-'+GOODS+'.png')});await b.close();return}
await page.locator('table tbody tr').nth(idx).locator('button:has(.pi-eye)').click();
await page.waitForSelector('cdtnn-process-tree-panel',{timeout:20000});await page.waitForTimeout(7000);
const info=await page.evaluate(()=>{const panel=document.querySelector('cdtnn-process-tree-panel');const els=[...panel.querySelectorAll('*')].filter(e=>e.children.length===0&&/^Nhập hàng vào kho$/.test((e.textContent||'').trim()));
return els.map(e=>{let n=e;const chain=[];for(let i=0;i<5&&n;i++){chain.push(n.className);n=n.parentElement}return chain})});
console.log('NHVK nodes',JSON.stringify(info));
const tree=await page.evaluate(()=>document.querySelector('cdtnn-process-tree-panel').innerText.split('\n').map(s=>s.trim()).filter(Boolean));console.log(JSON.stringify(tree));
const nodes=page.locator('cdtnn-process-tree-panel').getByText(/^Nhập hàng vào kho$/);console.log('count',await nodes.count());
await page.screenshot({path:path.join(OUT,'cay-'+TAG+'-'+GOODS+SUF+'.png')});
if(await nodes.count()){await nodes.first().scrollIntoViewIfNeeded();await nodes.first().click();await page.waitForTimeout(6000);console.log('url',page.url().replace(BASE,''));await page.screenshot({path:path.join(OUT,'bam-nhvk-'+TAG+'-'+GOODS+SUF+'.png')});}
console.log('blocked',blocked.length,JSON.stringify(blocked.slice(0,5)));await b.close();})().catch(e=>{console.error('LOI',e.message);process.exit(1)});




