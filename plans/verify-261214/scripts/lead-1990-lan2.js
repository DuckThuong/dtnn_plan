'use strict';
/* PM-1990 lần 2 — CHỈ ĐỌC (pwh.js chặn mọi ghi). Không bấm Đổi người ký.
 * - luong_chicuc3 (Quản trị kho CC-KV3): 37537 — API chi tiết + options + mở giao diện xem, đếm nút "Đổi người ký".
 * - luong_chicuc2 (Quản trị kho CC-KV2, có quyền điểm kho giao DK6.KV2): 37537 — API chi tiết + options.
 * - admin_dtnn (cấp Cục): API chi tiết các BBĐC CC-HN ứng viên để lập danh sách cho lần kiểm sau (không phải QTK CC-HN). */
const path = require('path');
const fs = require('fs');
const { open, WEB } = require('./pwh.js');

const OUT = path.resolve(__dirname, '..', 'PM-1990', 'lan-2');
const CASES = [
  ['37537-luong_chicuc3', 37537, 'docCode=BBDC&mode=view&goods=MUOI&method=NHAP_DCNB&treeRoot=37342', 'DEV_ACC_LUONG_CHICUC3', true],
  ['37537-luong_chicuc2', 37537, null, 'DEV_ACC_LUONG_CHICUC2', false],
  ['936-admin', 936, null, 'DTNN_ADMIN', false],
  ['36393-admin', 36393, null, 'DTNN_ADMIN', false],
  ['23441-admin', 23441, null, 'DTNN_ADMIN', false],
  ['19685-admin', 19685, null, 'DTNN_ADMIN', false],
  ['23383-admin', 23383, null, 'DTNN_ADMIN', false],
  ['6447-admin', 6447, null, 'DTNN_ADMIN', false],
];

(async () => {
  const summary = [];
  const byAcc = {};
  for (const c of CASES) (byAcc[c[3]] = byAcc[c[3]] || []).push(c);
  for (const [acc, list] of Object.entries(byAcc)) {
    const s = await open({ userKey: acc + '_USER', passKey: acc + '_PASSWORD', outDir: OUT });
    try {
      for (const [label, id, q, , ui] of list) {
        const det = await s.apiGet('/config-engine/api/business-minutes/' + id);
        let d = {};
        try { d = JSON.parse(det.text); d = d.data || d; } catch (_) { /* không phải JSON */ }
        const opt = await s.apiGet('/config-engine/api/business-minutes/' + id + '/signer-admin/approved/options');
        const flags = { status: det.status, canChangeCancelUser: d.canChangeCancelUser, cancelUser: d.cancelUser, cancelLocked: d.cancelLocked, approvalStatus: d.approvalStatus, docNo: d.docNo };
        s.save('api-' + label + '-detail-flags.json', flags);
        s.save('api-' + label + '-approved-options.json', opt);
        const row = { label, id, ...flags, optionsHttp: opt.status, optionsSnippet: opt.text.slice(0, 400) };
        if (ui) {
          await s.page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/' + id + '?' + q, { waitUntil: 'domcontentloaded' });
          await s.page.waitForTimeout(10000);
          row.btnTestId = await s.page.locator('[data-testid="approved-signer-button"]').count();
          row.btnText = await s.page.locator('button:visible').filter({ hasText: /Đổi người ký/ }).count();
          const m = (await s.page.locator('body').innerText()).match(/BBDC\/\d{4}\/2026\/[A-Z0-9-]+/g);
          row.docNoOnPage = m ? [...new Set(m)] : null;
          await s.page.screenshot({ path: path.join(OUT, 'ui-' + label + '.png'), fullPage: false });
        }
        summary.push(row);
        console.log(JSON.stringify(row));
      }
    } finally {
      await s.close();
      for (const f of ['network-blocked.json', 'network-api.json']) {
        const p = path.join(OUT, f);
        if (fs.existsSync(p)) fs.renameSync(p, path.join(OUT, acc + '-' + f));
      }
    }
  }
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2), 'utf8');
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
