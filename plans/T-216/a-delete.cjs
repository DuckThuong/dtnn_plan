module.exports = async (page, h) => {
  const ID = process.env.DOCID, TAG = process.env.TAG;
  page.on('response', async (r)=>{ if(r.request().method()!=='GET' && !/field-options|7080/.test(r.url())) console.log('RESP', r.request().method(), r.status(), r.url().replace(h.BASE,'').slice(0,110), (await r.text().catch(()=>'')).slice(0,200)); });
  await page.goto(h.BASE + `/document-dynamic/menu/NHAP_HANG_QT/${ID}?docCode=${process.env.DOCCODE||'PNK'}&mode=view&goods=VT&method=NHAP_DCNB&treeRoot=37675`, { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(7000);
  await page.locator('button').filter({hasText:/^\s*Xóa\s*$/}).first().click();
  await page.waitForTimeout(2500); await h.shot(TAG+'-xoa-hoi');
  await page.locator('button').filter({hasText:/^\s*(Xóa|Xác nhận|Đồng ý)\s*$/}).last().click();
  await page.waitForTimeout(6000); await h.shot(TAG+'-sau-xoa');
};

