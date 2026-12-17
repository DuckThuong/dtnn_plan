// T-386 E2E local (chỉ đọc): cờ Đổi người ký + options của BKCH ĐCNB Chờ duyệt; cờ canChangeCancelUser ở danh sách bản Đã duyệt.
const PENDING = [37255, 37125];
module.exports = async ({ api, log }) => {
  for (const id of PENDING) {
    const d = await api('GET', `/config-engine/api/business-minutes/${id}`);
    const b = d.body && d.body.data;
    log(`DETAIL ${id} http=${d.status} no=${b && b.docNo} status=${b && b.approvalStatus} canChangeSigner=${b && b.canChangeSigner}`);
    const plan = await api('GET', `/config-engine/api/business-minutes/${id}/signer-plan`);
    const steps = (plan.body && plan.body.data && (plan.body.data.steps || plan.body.data)) || [];
    const open = Array.isArray(steps) ? steps.filter((s) => s && (s.current || s.status === 'PENDING' || s.active)) : [];
    log(`PLAN ${id} http=${plan.status} open=${JSON.stringify(open.map((s) => [s.stepName || s.name, s.signRole || s.role, s.assignee || s.username]))}`);
    const o = await api('GET', `/config-engine/api/business-minutes/${id}/signer-admin/options`);
    const od = o.body && o.body.data;
    log(`OPTIONS ${id} http=${o.status} step=${od && od.stepName} current=${od && od.currentAssignee} n=${od && od.candidates ? od.candidates.length : '-'} msg=${o.body && (o.body.message || JSON.stringify(o.body.error || '')).slice(0, 200)}`);
  }
  const s = await api('POST', '/config-engine/api/business-minutes/search', {
    filter: { direction: 'IMPORT', approvalStatus: 'DaDuyet' }, pagination: { page: 1, size: 50 },
  });
  const rows = (s.body && s.body.data && s.body.data.content) || [];
  const flagged = rows.filter((r) => r.canChangeCancelUser === true).map((r) => `${r.docHeaderId}:${r.docNo}`);
  const flagFalse = rows.filter((r) => r.canChangeCancelUser === false).length;
  log(`LIST DaDuyet http=${s.status} rows=${rows.length} canChangeCancelUser=true:${JSON.stringify(flagged)} false=${flagFalse}`);
};
