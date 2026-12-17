// T-357 AC-2: ACT=submit (người lập) | ACT=approve (người duyệt) | ACT=show — BKCH 38199, ghi request/response + SIGN_DATE.
const CE = process.env.CE_LOCAL + '/api';
const ID = Number(process.env.NEW_ID || 38199);
module.exports = async function s({ ctx, log, auth }) {
  const call = async (method, path, data) => {
    const r = await ctx.request.fetch(CE + path, { method, headers: { authorization: auth, 'content-type': 'application/json' }, data });
    const t = (await r.body()).toString('utf8'); let j = null; try { j = JSON.parse(t); } catch { /* */ }
    return { status: r.status(), j, t };
  };
  const show = async (tag) => {
    const d = (await call('GET', `/business-minutes/${ID}`)).j.data;
    log(tag, JSON.stringify({ no: d.docNo, st: d.approvalStatus, mode: d.signSubmitMode, DOC_DATE: d.attrs.DOC_DATE, SIGN_DATE: d.attrs.SIGN_DATE ?? null, canSign: d.canSign }));
    return d;
  };
  await show('TRƯỚC');
  const act = process.env.ACT || 'show';
  if (act === 'submit') {
    const body = { signSubmitMode: 'INTERNAL', ...(process.env.SIGN_METHOD ? { signMethod: process.env.SIGN_METHOD } : {}), ...(process.env.PIN ? { pin: process.env.PIN } : {}) };
    const r = await call('PUT', `/business-minutes/${ID}/submit`, body);
    log(`SUBMIT PUT /business-minutes/${ID}/submit ${JSON.stringify({ ...body, pin: body.pin ? '***' : undefined })} ⇒ HTTP ${r.status} | ${JSON.stringify(r.j ? (r.j.detail || r.j.message) : r.t.slice(0, 300))}`);
  }
  if (act === 'approve') {
    const body = { pin: process.env.PIN || '123456', ...(process.env.SIGN_METHOD ? { signMethod: process.env.SIGN_METHOD } : {}) };
    const r = await call('PUT', `/business-minutes/${ID}/approve`, body);
    log(`APPROVE PUT /business-minutes/${ID}/approve {pin:'***'${body.signMethod ? ', signMethod:' + body.signMethod : ''}} ⇒ HTTP ${r.status} | ${JSON.stringify(r.j ? (r.j.detail || r.j.message) : r.t.slice(0, 300))}`);
  }
  await show('SAU');
  const p = await call('GET', `/business-minutes/${ID}/signer-plan`);
  for (const st of (p.j && p.j.data && p.j.data.steps) || []) log('STEP', st.stepKey, st.stepName, 'default=' + st.defaultUsername, 'done=' + (st.signed ?? st.status ?? ''));
};
