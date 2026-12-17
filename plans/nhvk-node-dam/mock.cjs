'use strict';
// Không có nhánh DEV nào thiếu dữ liệu NHVK ⇒ giả lập CHỈ phía trình duyệt: sửa phản hồi GET/POST cây (xóa docs NHVK/PNK) bằng page.route; KHÔNG ghi DEV.
const path=require('path');const {open}=require('./lib.cjs');
const OUT=path.join(__dirname,'anh');const TAG=process.argv[2]||'sau';
const activeChips=(p)=>p.evaluate(()=>[...document.querySelectorAll('button.p-button-rounded')].filter(e=>!e.classList.contains('p-button-outlined')).map(e=>e.innerText.trim()).filter(Boolean));
async function chip(page,t){const b=page.locator('button.p-button-rounded',{hasText:new RegExp('^\\s*'+t+'\\s*$')}).first();if(!(await b.count()))return;if((await b.getAttribute('class')).includes('p-button-outlined'))await b.click();for(let i=0;i<30;i++){if((await activeChips(page)).includes(t))break;await page.waitForTimeout(400)}await page.waitForLoadState('networkidle').catch(()=>{});await page.waitForTimeout(2500)}
(async()=>{process.env.ACC_PFX='DEV_ACC_LUONG_CHICUC3';const {b,page,blocked,BASE}=await open();
let hit=0;
await page.route(/\/decision-tree/i,async(route)=>{const res=await route.fetch();let txt=await res.text();try{const j=JSON.parse(txt);const root=j.data||j;let n=0;
 const strip=(br)=>{if(Array.isArray(br.docs)){const before=br.docs.length;br.docs=br.docs.filter(d=>!['NHVK','PNK'].includes(d.docTypeCode));n+=before-br.docs.length}};
 (root.branches||[]).forEach(strip);(root.peerRoots||[]).forEach(p=>(p.branches||[]).forEach(strip));
 if(n){hit++;console.log('tree mock: bo',n,'docs NHVK/PNK',route.request().url().replace(BASE,''));txt=JSON.stringify(j)}}catch(e){}
 await route.fulfill({response:res,body:txt})});
await page.goto(BASE+'/document-dynamic/menu/NHAP_HANG_QT?goods=VT&method=NHAP_DCNB',{waitUntil:'networkidle'}).catch(()=>{});
await page.waitForTimeout(3000);await chip(page,'Vật tư');await chip(page,'Điều chuyển nội bộ');
const rows=await page.evaluate(()=>[...document.querySelectorAll('table tbody tr')].map(r=>[...r.children].map(c=>c.innerText.replace(/\s+/g,' ').trim())));
const idx=rows.findIndex(r=>/15\/QĐ-CC-KV3/.test(r[1]));console.log('idx',idx);
await page.locator('table tbody tr').nth(idx).locator('button:has(.pi-eye)').click();
await page.waitForSelector('cdtnn-process-tree-panel',{timeout:20000});await page.waitForTimeout(7000);
const r=await page.evaluate(()=>[...document.querySelectorAll('cdtnn-process-tree-panel .wf-tree-label-text')].filter(e=>e.textContent.trim()==='Nhập hàng vào kho').map(e=>{const it=e.closest('.wf-tree-item');return {cls:it.className,text:it.innerText.replace(/\s+/g,' ')}}));
console.log('NHVK',JSON.stringify(r),'mockHit',hit);
await page.screenshot({path:path.join(OUT,'cay-chua-co-nhvk-'+TAG+'.png')});
const nodes=page.locator('cdtnn-process-tree-panel').getByText(/^Nhập hàng vào kho$/);
if(await nodes.count()){await nodes.first().click();await page.waitForTimeout(6000);console.log('url',page.url().replace(BASE,''));await page.screenshot({path:path.join(OUT,'bam-nhvk-chua-co-'+TAG+'.png')}); }
console.log('blocked',blocked.length);await b.close();})().catch(e=>{console.error('LOI',e.message);process.exit(1)});


