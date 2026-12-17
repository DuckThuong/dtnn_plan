// T-357 thăm dò (chỉ đọc): kế hoạch ký + thông tin BKCH/LNK dự thảo qua config-engine LOCAL.
const CE = process.env.CE_LOCAL + '/api';
module.exports = async function s({ ctx, log, auth }) {
  const get = async (p) => { const r = await ctx.request.fetch(CE + p, { headers: { authorization: auth } }); return { status: r.status(), t: (await r.body()).toString('utf8') }; };
  for (const id of [37585, 37587, 38148]) {
    const d = await get(`/business-minutes/${id}`);
    let j = null; try { j = JSON.parse(d.t).data; } catch { /* */ }
    log('DOC', id, d.status, j && JSON.stringify({ no: j.docNo, st: j.approvalStatus, DOC_DATE: j.attrs && j.attrs.DOC_DATE, docDate: j.docDate, SIGN_DATE: j.attrs && j.attrs.SIGN_DATE }));
    const p = await get(`/business-minutes/${id}/signer-plan`);
    log('PLAN', id, p.status, p.t.slice(0, 1500));
  }
};
