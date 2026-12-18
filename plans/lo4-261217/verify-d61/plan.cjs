// Đọc signer-plan của các chứng từ (chỉ GET), in gọn: bước / vai / số ứng viên / lỗi. IDS=id,id,...
module.exports = async ({ log, api }) => {
  for (const id of (process.env.IDS || '').split(',').filter(Boolean)) {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/signer-plan`);
    const d = (r.body && (r.body.data || r.body)) || {};
    log('PLAN', id, r.status, JSON.stringify((d.steps || []).map((t) => [t.stepKey, t.signRole, (t.defaultCandidates || []).length, (t.error || '').slice(0, 40)])), 'src=' + JSON.stringify(d.sourceSiteSteps));
  }
};
