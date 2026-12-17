// T-430 AC-2: BKCH ĐCNB (hình thức thường) — signer-plan chỉ đọc, chân GIÁM SÁT phải còn.
module.exports = async ({ api, log }) => {
  const id = Number(process.env.NEW_ID);
  const r = await api('GET', `/config-engine/api/business-minutes/${id}/signer-plan`);
  log('PLAN', id, r.status);
  for (const st of ((r.body && r.body.data && r.body.data.steps) || [])) log('STEP', st.stepKey, st.stepName, st.signRole, 'default=' + st.defaultUsername, 'cand=' + JSON.stringify(st.defaultCandidates || []), st.error ? 'error=' + st.error.slice(0, 90) : '');
  if (!(r.body && r.body.data)) log('RAW', JSON.stringify(r.body).slice(0, 300));
};
