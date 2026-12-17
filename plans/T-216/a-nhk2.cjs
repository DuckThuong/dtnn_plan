module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/37738?docCode=PNK&mode=view&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(8000);
  await page.locator('text=Nhập hàng vào kho').first().click();
  await page.waitForTimeout(8000);
  await page.locator('text=PNK/0010/2026/CC-KV3').first().click();
  await page.waitForTimeout(5000);
  await h.shot('nhk-chon-0010');
  console.log((await page.evaluate(() => document.body.innerText.replace(/\s+/g,' '))).split('QUẢN LÝ SERIAL')[1]?.slice(0,800));
  console.log(await page.evaluate(()=>[...document.querySelectorAll('button')].map(e=>e.innerText.trim()).filter(Boolean).join(' | ')));
  console.log(await page.evaluate(()=>[...document.querySelectorAll('input,textarea')].map((e,i)=>i+':'+(e.placeholder||'')+'='+(e.value||'')+(e.disabled?'[dis]':'')).join(' | ')));
};
