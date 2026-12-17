// T-357 AC-2 bước 2: xem lựa chọn Người giao / Giám sát của BKCH 38199; SET=1 thì ghi DELIVERER_USER / SUPERVISOR_USER (PUT /update).
const CE = process.env.CE_LOCAL + '/api';
const ID = Number(process.env.NEW_ID || 38199);
module.exports = async function s({ ctx, log, auth }) {
  const call = async (method, path, data) => {
    const r = await ctx.request.fetch(CE + path, { method, headers: { authorization: auth, 'content-type': 'application/json' }, data });
    const t = (await r.body()).toString('utf8'); let j = null; try { j = JSON.parse(t); } catch { /* */ }
    return { status: r.status(), j, t };
  };
  const d = (await call('GET', `/business-minutes/${ID}`)).j.data;
  const q = Object.entries(d.attrs).filter(([, v]) => v != null && String(v).length < 80).map(([k, v]) => `p.${k}=${encodeURIComponent(v)}`).join('&');
  for (const f of ['DELIVERER_USER', 'SUPERVISOR_USER']) {
    const o = await call('GET', `/business-minutes/field-options?code=BKCH&fieldKey=${f}&docHeaderId=${ID}&${q}`);
    const vals = (o.j && o.j.data || []).map((x) => x.value);
    log('OPT', f, o.status, vals.length, JSON.stringify(vals.filter((u) => /luong|thuky|thuong|kv3|cc3/i.test(String(u)))));
  }
  if (process.env.SET === '1') {
    const m = { ...d, attrs: { ...d.attrs, DELIVERER_USER: process.env.DELIVERER, SUPERVISOR_USER: process.env.SUPERVISOR } };
    const u = await call('PUT', '/business-minutes/update', m);
    log('UPDATE', u.status, u.status === 200 ? JSON.stringify({ D: u.j.data.attrs.DELIVERER_USER, S: u.j.data.attrs.SUPERVISOR_USER, SIGN_DATE: u.j.data.attrs.SIGN_DATE ?? null }) : u.t.slice(0, 500));
    const p = await call('GET', `/business-minutes/${ID}/signer-plan`);
    for (const st of (p.j && p.j.data && p.j.data.steps) || []) log('STEP', st.stepKey, st.stepName, 'default=' + st.defaultUsername);
  }
};
