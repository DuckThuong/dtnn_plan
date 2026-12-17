const { run } = require('./kv3-lib.js');
run({ step: 's10-pnk-domprobe', userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD', allow: [], fn: async (h) => {
  const { page, WEB } = h;
  await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/create?docCode=PNK&treeNode=chi-cuc-1-sp_PNK&goods=VT&method=NHAP_KHAC&treeRoot=38008', { waitUntil: 'domcontentloaded' });
  await h.wait(7000);
  
  await page.getByText('Chọn Đơn vị/vị trí lưu kho').first().click(); await h.wait(2000);
  const html = await page.evaluate(() => { const e = [...document.querySelectorAll('*')].find((x) => x.children.length === 0 && /Kho Vũ Thư/.test(x.textContent) && x.offsetParent); let p = e; for (let i = 0; i < 3 && p.parentElement; i++) p = p.parentElement; return p.outerHTML.slice(0, 1800); });
  console.log(html);
}});

