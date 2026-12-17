const path=require('path');
module.exports = async (page, h) => {
  const ID = process.env.DOCID, TAG = process.env.TAG;
  page.on('response', async (r)=>{ if(r.request().method()!=='GET' && !/field-options|7080/.test(r.url())) console.log('RESP', r.request().method(), r.status(), r.url().replace(h.BASE,'').slice(0,110), (await r.text().catch(()=>'')).slice(0,250)); });
  await page.goto(h.BASE + `/document-dynamic/menu/NHAP_HANG_QT/${ID}?docCode=${process.env.DOCCODE||'PNK'}&mode=view&goods=VT&method=NHAP_DCNB&treeRoot=37675`, { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(7000);
  await page.locator('button').filter({hasText:/^\s*Gửi duyệt\s*$/}).first().click();
  await page.waitForTimeout(4000);
  const dlg = page;
  const di = page.getByPlaceholder('dd/mm/yyyy').last();
  await di.click(); await page.waitForTimeout(800); await h.shot(TAG+'-lich'); await page.locator('.p-datepicker-calendar td:not(.p-datepicker-other-month) span').filter({hasText:/^11$/}).first().click(); await page.waitForTimeout(600);
  await page.locator('input[type=file]').last().setInputFiles(path.resolve('plans/T-216/E2E-261211-pnk-ky-ngoai.pdf'));
  await page.waitForTimeout(3000);
  await h.shot(TAG+'-ky-ngoai-dien');
  await page.locator('button').filter({hasText:/^\s*Xác nhận\s*$/}).last().click();
  await page.waitForTimeout(8000);
  await h.shot(TAG+'-sau-ky');
};



