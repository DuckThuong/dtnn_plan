module.exports = async (page, h) => {
  await page.goto(h.BASE + '/document-dynamic/menu/NHAP_HANG_QT/37738?docCode=PNK&mode=view&goods=VT&method=NHAP_DCNB&treeRoot=37675', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(8000);
  await page.locator('button').filter({hasText:/Chỉnh sửa/}).first().click();
  await page.waitForTimeout(6000);
  const t = page.locator('text=Đơn vị/vị trí lưu kho').first(); const box = await t.boundingBox(); console.log(JSON.stringify(box));
  await page.mouse.click(box.x+200, box.y+45);
  await page.waitForTimeout(2500);
  await h.shot('pnk2-kho-dropdown');
  console.log(await page.evaluate(()=>[...document.querySelectorAll('[role=option],[role=treeitem],.p-tree-node-label,.p-treenode-label,li')].map(e=>e.innerText.trim()).filter(Boolean).slice(0,40).join(' | ')));
};
