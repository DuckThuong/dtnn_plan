// Preview kế hoạch ký (không ghi) với attrs đổi: ID=<id> VARIANTS="tên|K=V;K=V#tên|K=V"
module.exports = async ({ log, api }) => {
  const g = await api('GET', `/config-engine/api/business-minutes/${process.env.ID}`);
  const base = g.body.data;
  for (const v of (process.env.VARIANTS || '').split('#').filter(Boolean)) {
    const [name, kvs] = v.split('|'); const d = JSON.parse(JSON.stringify(base)); d.attrs = d.attrs || {};
    for (const kv of (kvs || '').split(';').filter(Boolean)) { const [k, val] = kv.split('='); d.attrs[k] = val; if (k === 'WAREHOUSE_ID') d.warehouseId = Number(val); }
    const r = await api('POST', '/config-engine/api/business-minutes/signer-plan-preview', d);
    const dd = (r.body && (r.body.data || r.body)) || {};
    log('PREVIEW', name, r.status, JSON.stringify((dd.steps || []).map((t) => [t.stepKey, t.signRole, (t.defaultCandidates || []).length, t.defaultUsername || '', (t.error || '').slice(0, 70)])));
  }
};
