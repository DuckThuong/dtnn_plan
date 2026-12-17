'use strict';
const path = require('path');
const fs = require('fs');
const { open, WEB } = require('./pw');

const OUT = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261214/PM-1990';

const CASES = [
  // [nhãn, id, query, tài khoản]
  ['37537-luong_chicuc3', 37537, 'docCode=BBDC&mode=view&goods=MUOI&method=NHAP_DCNB&treeRoot=37342', 'DEV_ACC_LUONG_CHICUC3'],
  ['37537-admin', 37537, 'docCode=BBDC&mode=view&goods=MUOI&method=NHAP_DCNB&treeRoot=37342', 'DTNN_ADMIN'],
  ['23441-admin', 23441, 'docCode=BBDC&mode=view', 'DTNN_ADMIN'],
  ['36393-admin', 36393, 'docCode=BBDC&mode=view', 'DTNN_ADMIN'],
  ['936-admin', 936, 'docCode=BBDC&mode=view', 'DTNN_ADMIN'],
];

(async () => {
  const summary = [];
  const byAcc = {};
  for (const c of CASES) (byAcc[c[3]] = byAcc[c[3]] || []).push(c);
  for (const [acc, list] of Object.entries(byAcc)) {
    const userKey = acc.startsWith('DEV_ACC') ? acc + '_USER' : acc + '_USER';
    const passKey = acc + '_PASSWORD';
    const s = await open({ userKey, passKey, outDir: OUT });
    try {
      for (const [label, id, q] of list) {
        const det = await s.apiGet('/config-engine/api/business-minutes/' + id);
        let d = {};
        try { d = JSON.parse(det.text); d = d.data || d; } catch (_) { /* */ }
        const opt = await s.apiGet('/config-engine/api/business-minutes/' + id + '/signer-admin/approved/options');
        s.save('api-' + label + '-detail-flags.json', { status: det.status, canChangeCancelUser: d.canChangeCancelUser, cancelUser: d.cancelUser, cancelLocked: d.cancelLocked, approvalStatus: d.approvalStatus, docNo: d.docNo });
        s.save('api-' + label + '-approved-options.json', opt);
        await s.page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/' + id + '?' + q, { waitUntil: 'domcontentloaded' });
        await s.page.waitForTimeout(9000);
        const btnTestId = await s.page.locator('[data-testid="approved-signer-button"]').count();
        const btnText = await s.page.locator('button:visible').filter({ hasText: /Đổi người ký/ }).count();
        const title = (await s.page.locator('body').innerText()).match(/BBDC\/\d{4}\/2026\/[A-Z0-9-]+/g);
        await s.page.screenshot({ path: path.join(OUT, 'ui-' + label + '.png'), fullPage: false });
        const row = { label, id, detailHttp: det.status, canChangeCancelUser: d.canChangeCancelUser, cancelUser: d.cancelUser, optionsHttp: opt.status, optionsSnippet: opt.text.slice(0, 300), btnTestId, btnText, docNoOnPage: title ? [...new Set(title)] : null };
        summary.push(row);
        console.log(JSON.stringify(row));
      }
    } finally {
      await s.close();
      for (const f of ['network-blocked.json', 'network-api.json']) {
        fs.renameSync(path.join(OUT, f), path.join(OUT, acc + '-' + f));
      }
    }
  }
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
