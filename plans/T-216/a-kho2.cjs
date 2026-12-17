module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/37738?docCode=PNK&mode=view&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(8000);
  await page.locator('button').filter({hasText:/Chỉnh sửa/}).first().click();
  await page.waitForTimeout(6000);
  console.log(await page.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>e.children.length<3 && /^Điểm kho Vũ Thư/.test((e.value||e.innerText||'').trim())).map(e=>e.tagName+'.'+e.className+' ro='+e.readOnly+' '+(e.closest('[formcontrolname],[ng-reflect-name]')?.outerHTML||'').slice(0,200)).join('\n')));
  const el = page.locator('textarea, input').filter({hasText:/x/}).first();
};

