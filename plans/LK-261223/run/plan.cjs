// Đọc chuỗi ký dự kiến của thẻ ID (GET signer-plan, BE local). CHỈ ĐỌC.
module.exports = async ({ api, log }) => {
  const id = process.env.ID;
  const r = await api('GET', `/inventory/api/stock-card/${id}/signer-plan`); log('> PLAN', r.status, JSON.stringify(r.body && r.body.data).slice(0, 2500));
  const g = await api('GET', `/inventory/api/stock-card/${id}`); const d = g.body && g.body.data; log('> CARD', g.status, JSON.stringify(d && { id: d.stockCardId, no: d.cardNo, st: d.approvalStatus, by: d.createdBy, actions: d.actions || d.allowedActions || d.permissions }).slice(0, 800));
};
