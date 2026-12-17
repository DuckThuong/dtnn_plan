'use strict';
/* PM-1947: lấy Việc của tôi (chờ duyệt) của từng tài khoản có trong bi-mat.env, ghi actionAt để so với lịch sử giao task. Chỉ GET. */
const fs = require('fs');
const path = require('path');
const { open } = require('./common');

const OUT = path.join(__dirname, '..', 'PM-1947', 'mywork-pending.json');
const KEYS = ['DTNN_ADMIN', 'DTNN_TOTRUONG', 'DTNN_CHICUC3', 'DTNN_CHICUC2', 'DTNN_THUKHO_KV3',
  'DEV_ACC_LUONG_KTTC_KV2', 'DEV_ACC_LUONG_KHQLGDT_KV2', 'DEV_ACC_LUONG_KTBQ_KV2', 'DEV_ACC_LUONG_CB_CC2', 'DEV_ACC_LUONG_CHICUC2',
  'DEV_ACC_LUONG_CHICUC3', 'DEV_ACC_LUONG_KT_CC3', 'DEV_ACC_LUONG_QLH_CC3', 'DEV_ACC_LUONG_KTBQ_CC3', 'DEV_ACC_THUKHO_KV3'];

(async () => {
  const result = {};
  for (const k of KEYS) {
    let s;
    try {
      s = await open(k);
      const r = await s.api('/config-engine/api/my-work/summary');
      const d = r.json && r.json.data;
      const pending = (d && (d.pending || d.pendingItems)) || [];
      result[k] = { status: r.status, keys: d ? Object.keys(d) : null, pending: pending.map((x) => ({ ownerTable: x.ownerTable, ownerId: x.ownerId, code: x.code, stepName: x.stepName, actionAt: x.actionAt })), blocked: s.blocked };
      console.log(k, r.status, 'pending=' + pending.length);
    } catch (e) {
      result[k] = { error: e.message };
      console.log(k, 'LỖI', e.message);
    } finally {
      if (s) await s.browser.close();
    }
  }
  fs.writeFileSync(OUT, JSON.stringify(result, null, 2), 'utf8');
})();
