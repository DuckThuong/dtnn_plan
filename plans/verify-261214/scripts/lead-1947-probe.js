'use strict';
// PM-1947 dò (CHỈ GET): ai có quyền Đổi người ký (signer-admin/options) trên các chứng từ Chờ duyệt do phòng test tạo.
const fs = require('fs');
const path = require('path');
const { open } = require('./lead-pwh-write');
const OUT = 'C:/Users/thuongtd6/Desktop/FPT/DTNN/plans/verify-261214/PM-1947/ghi-dev';
const IDS = (process.argv[2] || '37255,37139,37125').split(',');
const ACCS = (process.argv[3] || 'DTNN_ADMIN,DEV_ACC_LUONG_CHICUC2,DEV_ACC_LUONG_KHQLGDT_KV2,DEV_ACC_LUONG_KTTC_KV2,DEV_ACC_LUONG_KTBQ_KV2,DEV_ACC_LUONG_CB_CC2').split(',');

(async () => {
  const out = {};
  for (const acc of ACCS) {
    let s;
    try {
      s = await open({ userKey: acc + '_USER', passKey: acc + '_PASSWORD' });
      out[acc] = {};
      for (const id of IDS) {
        const r = await s.apiGet(`/config-engine/api/business-minutes/${id}/signer-admin/options`);
        let d = r.text.slice(0, 3000);
        try { const j = JSON.parse(r.text); d = r.status === 200 ? j.data : { raw: r.text.slice(0, 600) }; } catch (_) { /* */ }
        out[acc][id] = { status: r.status, data: d };
        console.log(acc, id, r.status, JSON.stringify(d).slice(0, 400));
      }
      out[acc].blocked = s.blocked;
    } catch (e) { out[acc] = { error: e.message }; console.log(acc, 'LỖI', e.message); } finally { if (s) await s.browser.close(); }
  }
  fs.writeFileSync(path.join(OUT, 'probe-signer-admin-options.json'), JSON.stringify(out, null, 2), 'utf8');
})();
