'use strict';
const { open, fs, path } = require('./lib.cjs');
(async () => {
  const { browser, page: p, FE } = await open('dev', 'DTNN_ADMIN'); const out = {};
  let tok = null; p.on('request', (q) => { const h = q.headers().authorization; if (h && /^Bearer eyJ/.test(h) && q.url().startsWith(FE)) tok = h; });
  await p.goto(FE + '/document-dynamic/menu/NHAP_HANG_QT?goods=LT&method=NHAP_DTHAU'); await p.waitForTimeout(7000);
  const K = { DECISION_KIND: 'Quyết định nhập kho', ISSUING_ORG_NAME: 'Chi cục DTNN khu vực III', METHOD: 'NHAP_KHAC', GOODS_CATEGORY_CODE: 'LT' };
  for (const lv of ['Cấp Chi Cục', 'CHI_CUC', 'CC', '']) { const s = new URLSearchParams({ code: 'QDNH', fieldKey: 'DECISION_NO' }); for (const [a, b] of Object.entries({ ...K, ISSUING_LEVEL: lv, DECISION_LEVEL: lv, METHOD_GROUP: '' })) if (b) s.set('p.' + a, b); const r = await fetch(FE + '/config-engine/api/business-minutes/field-options?' + s, { headers: { Authorization: tok } }); const j = await r.json(); out['canCu_' + lv] = (j.data || []).map((x) => x.value).filter((x, i) => i < 10 || /KV3/.test(x)); }
  // PM-2562: tab con
  await p.getByText('Quản lý nhập hàng', { exact: true }).last().click(); await p.waitForTimeout(3500);
  await p.screenshot({ path: path.join(__dirname, 'pm2562-tab.png') });
  out.tab = await p.locator('[role=tab]:visible, .p-tab:visible, .p-tabmenuitem:visible').allInnerTexts();
  // PM-2559
  await p.goto(FE + '/document-dynamic/menu/NHAP_HANG_QT/19062?docCode=BBXNKL&mode=view'); await p.waitForTimeout(6000);
  out.bbxnkl_man = await p.locator('table:visible').allInnerTexts();
  const r = await fetch(FE + '/config-engine/api/business-minutes/19062/render-current-template', { headers: { Authorization: tok } }); fs.writeFileSync(path.join(__dirname, 'pm2559-19062.pdf'), Buffer.from(await r.arrayBuffer())); out.pdf = r.status;
  console.log(JSON.stringify(out, null, 1)); await browser.close();
})().catch((e) => { console.error('LOI ' + e.stack); process.exit(1); });
