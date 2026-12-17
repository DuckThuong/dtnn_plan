module.exports = async (page, h) => {
  page.on('response', async (r)=>{ if(r.request().method()!=='GET' && !/field-options|7080/.test(r.url())) console.log('RESP', r.request().method(), r.status(), r.url().replace(h.BASE,'').slice(0,100), (await r.text().catch(()=>'')).slice(0,300)); });
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/37738?docCode=PNK&mode=view&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(8000);
  await page.locator('text=Nhập hàng vào kho').first().click();
  await page.waitForTimeout(8000);
  await page.locator('text=PNK/0010/2026/CC-KV3').first().click();
  await page.waitForTimeout(4000);
  const add = page.locator('button').filter({hasText:/Thêm thiết bị/}).first();
  await add.click(); await page.waitForTimeout(1500); await add.click(); await page.waitForTimeout(1500);
  const inp = page.locator('input[type=text], input:not([type])');
  console.log(await page.evaluate(()=>[...document.querySelectorAll('input,textarea')].map((e,i)=>i+':'+(e.placeholder||'')+'='+(e.value||'')+(e.disabled?'[dis]':'')).join(' | ')));
  await page.getByPlaceholder('Nhập số serial').nth(0).fill('E2E-261211-SN01'); await page.getByPlaceholder('Nhập số serial').nth(1).fill('E2E-261211-SN02'); await page.waitForTimeout(800); await h.shot('nhk-dien-serial'); await page.locator('button').filter({hasText:/^\s*Lưu\s*$/}).first().click(); await page.waitForTimeout(6000); await h.shot('nhk-sau-luu'); console.log((await page.evaluate(()=>[...document.querySelectorAll('.p-toast-message,[role=alert]')].map(e=>e.innerText).join(' / '))));
};

