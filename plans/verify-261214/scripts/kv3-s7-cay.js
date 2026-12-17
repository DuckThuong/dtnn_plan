'use strict';
/* T-253 bước 7 (CHỈ ĐỌC): luong_chicuc3 mở cây QĐ gốc (mặc định 38008) trong Quản lý nhập hàng VT Nhập khác; chụp + dump cây; tùy chọn bấm 1 node. */
const { run } = require('./kv3-lib.js');
const ROOT = process.argv[2] || '38008';
const NODE = process.argv[3] || '';

run({
  step: 's7-cay-' + ROOT + (NODE ? '-' + NODE.replace(/[^\w]/g, '_').slice(0, 20) : ''), userKey: 'DEV_ACC_LUONG_CHICUC3_USER', passKey: 'DEV_ACC_LUONG_CHICUC3_PASSWORD', allow: [],
  fn: async (h) => {
    const { page, WEB } = h;
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/' + ROOT + '?docCode=QDNH&mode=view&goods=VT&method=NHAP_KHAC&tab=grp_KHU_VUC', { waitUntil: 'domcontentloaded' });
    await h.wait(7000);
    await h.shot('cay', true);
    const t = await h.dump('cay');
    h.ev({ url: page.url(), buttons: await h.buttons() });
    const tree = await page.locator('p-tree, .p-tree, [class*=tree]').first().innerText().catch(() => '');
    h.ev({ tree: tree.slice(0, 3000) });
    if (NODE) {
      const n = page.getByText(NODE, { exact: false }).first();
      await n.click(); await h.wait(5000);
      await h.shot('node', true);
      await h.dump('node');
      h.ev({ url: page.url(), buttons: await h.buttons() });
    }
  },
});
