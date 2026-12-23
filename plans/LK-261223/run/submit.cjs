// V99/V100 — Gửi duyệt NỘI BỘ đúng thẻ ID (do mình tạo) bằng người đăng nhập, qua BE local (cùng endpoint/payload FE: PUT /stock-card/{id}/submit).
// Chạy với ALLOW_WRITE=1; chốt: chỉ gửi khi thẻ là Dự thảo, người tạo = EXPECT_CREATOR, số thẻ = EXPECT_NO.
module.exports = async ({ api, log }) => {
  const id = +process.env.ID;
  const g = await api('GET', `/inventory/api/stock-card/${id}`); const d = g.body && g.body.data;
  log('> TRUOC', g.status, JSON.stringify(d && { id: d.stockCardId, no: d.cardNo, st: d.approvalStatus, by: d.createdBy }));
  if (!d || +d.stockCardId !== id || d.approvalStatus !== 'DuThao' || d.createdBy !== process.env.EXPECT_CREATOR || d.cardNo !== process.env.EXPECT_NO) throw new Error('chot an toan: the khong dung — dung');
  const r = await api('PUT', `/inventory/api/stock-card/${id}/submit`, { signSubmitMode: 'INTERNAL', signers: { stockCardKeeperSign: process.env.KEEPER || 'thukho_kv3' }, extApprovalNo: null, extApprovalDate: null, documentIds: null });
  const s = r.body && r.body.data; log('> SUBMIT', r.status, JSON.stringify(s ? { id: s.stockCardId, st: s.approvalStatus, mode: s.signSubmitMode, simSignRequired: s.simSignRequired } : r.body).slice(0, 600));
};
