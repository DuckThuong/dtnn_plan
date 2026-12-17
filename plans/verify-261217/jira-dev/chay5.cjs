'use strict';
const { open } = require('./lib.cjs');
(async () => {
  const { browser, page: p, FE } = await open('dev', 'DTNN_ADMIN');
  let tok = null; p.on('request', (q) => { const h = q.headers().authorization; if (h && /^Bearer eyJ/.test(h) && q.url().startsWith(FE)) tok = h; });
  await p.goto(FE + '/document-dynamic/menu/NHAP_HANG_QT?goods=LT&method=NHAP_DTHAU'); await p.waitForTimeout(6000);
  for (const lv of ['4']) { const s = new URLSearchParams({ code: 'QDNH', fieldKey: 'DECISION_NO', 'p.DECISION_KIND': 'Quyết định nhập kho', 'p.ISSUER_LEVEL': lv, 'p.METHOD': 'NHAP_KHAC', 'p.CATEGORY_CODE': 'LT', 'p.ISSUING_ORG_NAME': 'Chi cục DTNN khu vực III' }); const r = await fetch(FE + '/config-engine/api/business-minutes/field-options?' + s, { headers: { Authorization: tok } }); const j = await r.json(); console.log(lv, r.status, JSON.stringify((j.data || []).map((x) => x.value)).slice(0, 500)); }
  await browser.close();
})();

