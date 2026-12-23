// #9 D61 (chỉ đọc): kế hoạch ký của chứng từ ĐCNB — bước chân điểm kho đi có người giữ vai không. IDS=id,id
module.exports = async ({ api, log }) => {
  for (const id of (process.env.IDS || '').split(',').filter(Boolean)) {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/signer-plan`); const d = r.body?.data || {};
    const steps = d.steps || d.plan?.steps || [];
    log(`PLAN|${id}|status=${r.status}|` + steps.map((s) => `${s.stepKey}(${s.signRole}):def=${s.defaultUsername || '-'} cand=${(s.defaultCandidates || []).length} err=${s.error ? 'Y' : 'N'}`).join(' ; ') + (r.status === 200 ? '' : '|' + JSON.stringify(r.body).slice(0, 200)));
  }
};
