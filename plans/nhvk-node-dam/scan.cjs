'use strict';
// Quét (chỉ đọc) các cây nhập: tìm node "Nhập hàng vào kho" KHÔNG badge để chụp "giữ kiểu cũ".
const path=require('path');const {open}=require('./lib.cjs');
const activeChips=(p)=>p.evaluate(()=>[...document.querySelectorAll('button.p-button-rounded')].filter(e=>!e.classList.contains('p-button-outlined')).map(e=>e.innerText.trim()).filter(Boolean));
async function chip(page,t){const b=page.locator('button.p-button-rounded',{hasText:new RegExp('^\\s*'+t+'\\s*$')}).first();if(!(await b.count()))return false;if((await b.getAttribute('class')).includes('p-button-outlined'))await b.click();for(let i=0;i<30;i++){if((await activeChips(page)).includes(t))break;await page.waitForTimeout(400)}await page.waitForLoadState('networkidle').catch(()=>{});await page.waitForTimeout(2000);return true}
(async()=>{process.env.ACC_PFX='DEV_ACC_LUONG_CHICUC3';const {b,page,BASE}=await open();
const goods=[['VT','Vật tư']],methods=['Nhập theo kế hoạch','Điều chuyển nội bộ','Mua trực tiếp rộng rãi cho mọi đối tượng','Nhập chênh lệch kiểm kê','Nhập khác'];
for(const [g,gl] of goods)for(const m of methods){
 await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT',{waitUntil:'networkidle'}).catch(()=>{});await page.waitForTimeout(2500);
 await chip(page,gl);if(!(await chip(page,m))){console.log(g,m,'khong co chip');continue}
 await page.waitForTimeout(1500);const n=await page.locator('table tbody tr td').count()?await page.locator('table tbody tr').count():0;
 for(let i=0;i<Math.min(n,8);i++){
  const row=page.locator('table tbody tr').nth(i);if((await row.locator('td').count())<3)continue;const no=(await row.locator('td').nth(1).innerText()).trim();
  if(!(await row.locator('button:has(.pi-eye)').count()))continue;
  await row.locator('button:has(.pi-eye)').click();
  const ok=await page.waitForSelector('cdtnn-process-tree-panel',{timeout:15000}).then(()=>true).catch(()=>false);if(!ok){console.log(g,m,no,'no tree');await page.goBack().catch(()=>{});continue}
  await page.waitForTimeout(4500);
  const r=await page.evaluate(()=>[...document.querySelectorAll('cdtnn-process-tree-panel .wf-tree-label-text')].filter(e=>e.textContent.trim()==='Nhập hàng vào kho').map(e=>{const it=e.closest('.wf-tree-item');return {filled:it.classList.contains('is-doc-filled'),badge:(it.querySelector('.wf-tree-badge, [class*=badge]')||{}).innerText||null}}));
  console.log(g,m,no,JSON.stringify(r));
  await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT',{waitUntil:'networkidle'}).catch(()=>{});await page.waitForTimeout(2000);await chip(page,gl);await chip(page,m);
 }}
await b.close();})().catch(e=>{console.error('LOI',e.message);process.exit(1)});


