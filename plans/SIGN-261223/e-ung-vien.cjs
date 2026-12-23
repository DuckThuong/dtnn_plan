// CHAN-DI chỉ đọc: phân bố ứng viên Đổi người ký (signer-admin/options) theo kho, cho từng chứng từ IDS.
module.exports = async ({ api, log }) => {
  for (const id of (process.env.IDS || '23348').split(',').map(Number)) {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/signer-admin/options`); const d = (r.body && r.body.data) || {};
    const by = {}; for (const c of d.candidates || []) { const k = `${c.warehouseId}:${c.warehouseName}`; by[k] = (by[k] || 0) + 1; }
    log('UNG-VIEN', id, r.status, d.stepKey, 'n=' + (d.candidates || []).length, JSON.stringify(by).slice(0, 900));
  }
};
