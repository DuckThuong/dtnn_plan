// Xem trước kế hoạch ký (POST signer-plan-preview, không ghi) với điểm kho đi đổi sang từng kho. ID=<id chứng từ gốc> WHS=id,id
module.exports = async ({ log, api }) => {
  const id = process.env.ID;
  const g = await api('GET', `/config-engine/api/business-minutes/${id}`);
  const d = g.body && g.body.data; log('GET', g.status, Object.keys(d || {}).join(','));
  const s = JSON.stringify(d); const i = s.indexOf('DELIVERER_WAREHOUSE_ID'); log('CTX', s.slice(Math.max(0, i - 200), i + 300));
  for (const wh of (process.env.WHS || '').split(',').filter(Boolean)) {
    const x = JSON.parse(s.replace(/("DELIVERER_WAREHOUSE_ID"\s*:\s*)"?\d+"?/g, `$1"${wh}"`));
    const r = await api('POST', '/config-engine/api/business-minutes/signer-plan-preview', x);
    const b = r.body || {}; const dd = b.data || b;
    log('PREVIEW wh=' + wh, r.status, JSON.stringify((dd.steps || []).map((t) => [t.stepKey, t.signRole, (t.defaultCandidates || []).length, t.error || ''])), JSON.stringify(dd.sourceSiteSteps), b.detail || b.message || '');
  }
};
