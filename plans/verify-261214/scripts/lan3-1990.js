'use strict';
/* PM-1990 lần 3 — CHỈ ĐỌC (pwh.js chặn mọi ghi). admin_dtnn nay là Quản trị kho CC-HN. KHÔNG bấm Đổi người ký. */
const path = require('path');
const fs = require('fs');
const { open, WEB } = require('./pwh.js');

const OUT = path.resolve(__dirname, '..', 'PM-1990', 'lan-3');
const CASES = [
  ['936', 936, 'LT'],
  ['36393', 36393, 'LT'],
  ['23441', 23441, 'VT'],
];

(async () => {
  const summary = [];
  const s = await open({ outDir: OUT });
  try {
    for (const [label, id, goods] of CASES) {
      const det = await s.apiGet('/config-engine/api/business-minutes/' + id);
      let d = {};
      try { d = JSON.parse(det.text); d = d.data || d; } catch (_) { /* */ }
      const opt = await s.apiGet('/config-engine/api/business-minutes/' + id + '/signer-admin/approved/options');
      let optData = opt.text;
      try { const j = JSON.parse(opt.text); optData = opt.status === 200 ? j.data : j; } catch (_) { /* */ }
      if (optData && optData.candidates) optData = { ...optData, candidatesCount: optData.candidates.length, candidates: optData.candidates.slice(0, 15).map((c) => c.username) };
      const flags = { status: det.status, canChangeCancelUser: d.canChangeCancelUser, cancelUser: d.cancelUser, cancelLocked: d.cancelLocked, approvalStatus: d.approvalStatus, docNo: d.docNo };
      s.save('api-' + label + '-detail-flags.json', flags);
      s.save('api-' + label + '-approved-options.json', { http: opt.status, data: optData });
      const row = { label, id, at: new Date().toISOString(), ...flags, optionsHttp: opt.status, options: optData };
      await s.page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/' + id + '?docCode=BBDC&mode=view&goods=' + goods + '&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
      await s.page.waitForTimeout(12000);
      row.btnTestId = await s.page.locator('[data-testid="approved-signer-button"]').count();
      row.btnText = await s.page.locator('button:visible').filter({ hasText: /Đổi người ký/ }).count();
      const txt = await s.page.locator('body').innerText();
      const m = txt.match(/BBDC\/\d{4}\/2026\/[A-Z0-9-]+/g);
      row.docNoOnPage = m ? [...new Set(m)] : null;
      row.url = s.page.url();
      await s.page.screenshot({ path: path.join(OUT, 'ui-' + label + '.png'), fullPage: false });
      // vùng nút thao tác (thanh công cụ chứa nút Đổi người ký / Hủy / In)
      const btn = s.page.locator('[data-testid="approved-signer-button"]').first();
      if (row.btnTestId) {
        await btn.scrollIntoViewIfNeeded();
        const box = await btn.boundingBox();
        if (box) await s.page.screenshot({ path: path.join(OUT, 'ui-' + label + '-vung-nut.png'), clip: { x: Math.max(0, box.x - 700), y: Math.max(0, box.y - 60), width: 1000, height: 140 } });
      } else {
        await s.page.screenshot({ path: path.join(OUT, 'ui-' + label + '-vung-nut.png'), clip: { x: 0, y: 0, width: 1600, height: 260 } });
      }
      row.toolbarButtons = await s.page.locator('button:visible').evaluateAll((bs) => bs.map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim()).filter(Boolean).slice(0, 40));
      summary.push(row);
      console.log(JSON.stringify({ ...row, options: undefined, toolbarButtons: row.toolbarButtons.join(' / ') }));
    }
  } finally {
    await s.close();
  }
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2), 'utf8');
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
