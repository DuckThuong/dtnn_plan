'use strict';
/* PM-1947 lần 3 — CHỈ GET: admin_dtnn (QTK CC-HN) gọi signer-admin/options cho các chứng từ CC-HN Chờ duyệt;
 * ghi bước, người đang giữ, số ứng viên, admin_dtnn có trong ứng viên không, tài khoản nào trong bi-mat.env có trong ứng viên. */
const fs = require('fs'); const path = require('path');
const { open } = require('./pwh.js');
const OUT = path.resolve(__dirname, '..', 'PM-1947', 'lan-3');
const IDS = (process.argv[2] || '37333').split(',');
const SECRETS = path.join(process.env.APPDATA || '', 'aat-runner', 'rooms', 'sq_zp4d4gppz48', 'phong', 'bi-mat.env');
const known = fs.readFileSync(SECRETS, 'utf8').split(/\r?\n/).filter((l) => /_USER=/.test(l)).map((l) => l.split('=').slice(1).join('=').trim().toLowerCase());

(async () => {
  const s = await open({ outDir: OUT });
  const out = {};
  try {
    for (const id of IDS) {
      const r = await s.apiGet(`/config-engine/api/business-minutes/${id}/signer-admin/options`);
      let row = { http: r.status };
      try {
        const j = JSON.parse(r.text);
        if (r.status === 200) {
          const d = j.data || {};
          const c = (d.candidates || []).map((x) => (x.username || '').toLowerCase());
          row = { http: 200, stepKey: d.stepKey, stepName: d.stepName, current: d.currentAssignee, candidates: c.length, adminIn: c.includes('admin_dtnn'), currentIn: c.includes((d.currentAssignee || '').toLowerCase()), knownIn: c.filter((u) => known.includes(u)) };
        } else row.detail = j.detail;
      } catch (_) { row.raw = r.text.slice(0, 300); }
      out[id] = row;
      console.log(id, JSON.stringify(row));
    }
  } finally {
    s.save('probe-signer-admin-options-' + Date.now() + '.json', { out, blocked: s.blocked });
    await s.browser.close();
  }
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
