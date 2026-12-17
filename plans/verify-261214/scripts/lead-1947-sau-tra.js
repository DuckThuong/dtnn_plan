'use strict';
/* PM-1947: kiểm sau khi trả 19273 về thukho_luong. CHỈ ĐỌC. */
const path = require('path');
const { open } = require('./pwh.js');
(async () => {
  const s = await open({ outDir: path.resolve(__dirname, '..', 'PM-1947', 'lan-3') });
  try {
    const mw = await s.apiGet('/config-engine/api/my-work/summary');
    const d = JSON.parse(mw.text).data || {};
    const hit = (d.pending || []).filter((x) => x.ownerId === 19273);
    const opt = await s.apiGet('/config-engine/api/business-minutes/19273/signer-admin/options');
    let o = null; try { o = JSON.parse(opt.text).data; } catch (_) { /* */ }
    const out = { myWorkHttp: mw.status, pendingCount: d.pendingCount, item19273: hit, optionsHttp: opt.status, current: o && o.currentAssignee, stepKey: o && o.stepKey };
    s.save('5-sau-tra-nguoi-ky.json', out);
    console.log(JSON.stringify(out));
  } finally { await s.close(); }
})().catch((e) => { console.error('LOI', e.message); process.exit(1); });
