'use strict';
const path = require('path');
const fs = require('fs');
const { open } = require('./pw');
const OUT = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261214/PM-1990';
const IDS = (process.argv[2] || '37512,37880,37533,37371,37508,37365,36126').split(',').map(Number);
const ACC = process.argv[3] || 'DEV_ACC_LUONG_CHICUC3';

(async () => {
  const s = await open({ userKey: ACC + '_USER', passKey: ACC + '_PASSWORD', outDir: OUT });
  const rows = [];
  try {
    for (const id of IDS) {
      const det = await s.apiGet('/config-engine/api/business-minutes/' + id);
      let d = {};
      try { d = JSON.parse(det.text); d = d.data || d; } catch (_) { /* */ }
      const opt = await s.apiGet('/config-engine/api/business-minutes/' + id + '/signer-admin/approved/options');
      let o = opt.text;
      try { const j = JSON.parse(opt.text); const x = j.data || j; o = x.currentUsername || x.current ? { current: x.current || x.currentUsername, standing: x.standing, external: x.external, candidates: (x.candidates || []).length } : (j.detail || j.message); } catch (_) { /* */ }
      const row = { id, docNo: d.docNo, http: det.status, canChangeCancelUser: d.canChangeCancelUser, cancelUser: d.cancelUser, cancelLocked: d.cancelLocked, optionsHttp: opt.status, options: o };
      rows.push(row);
      console.log(JSON.stringify(row));
    }
  } finally {
    fs.writeFileSync(path.join(OUT, 'probe-' + ACC + '.json'), JSON.stringify(rows, null, 2));
    await s.close();
    for (const f of ['network-blocked.json', 'network-api.json']) fs.renameSync(path.join(OUT, f), path.join(OUT, 'probe-' + ACC + '-' + f));
  }
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
