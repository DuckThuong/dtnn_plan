// DTKHAC-261223 (#28 Dự thảo người khác không giữ chỗ). ACT=dump|create|delete|get. Chỉ tạo/xoá bản Dự thảo do chính tài khoản test lập.
// create: chép chứng từ nguồn SRC (hoặc payload PAYLOAD=out/x.json) + OVR (attrs JSON) + GRIDOVR; ghi tao-moi.tsv.
const fs = require('fs'); const CE = '/config-engine/api'; const DIR = __dirname; const TSV = DIR + '/tao-moi.tsv';
module.exports = async ({ api, log }) => {
  const be = process.env.CE_LOCAL ? 'LOCAL' : 'DEV-CU';
  const call = async (m, p, b) => { const r = await api(m, CE + p, b); return { status: r.status, j: r.body }; };
  const brief = (j) => JSON.stringify(j && (j.detail || j.message || j.errorCode) ? { code: j.errorCode || j.code, msg: j.detail || j.message, errs: j.errors || (j.data && j.data.errors) } : j).slice(0, 900);
  const act = process.env.ACT || 'get'; const id = Number(process.env.ID || 0); const src = Number(process.env.SRC || 0); const user = process.env.E2E_USER || '?';
  log('BE', be, 'ACT', act, 'USER', user);
  if (act === 'get') { const r = await call('GET', `/business-minutes/${id}`); const d = r.j && r.j.data; log('GET', r.status, d ? JSON.stringify({ id: d.docHeaderId, no: d.docNo, st: d.approvalStatus, by: d.createdBy }) : brief(r.j)); return; }
  if (act === 'delete') { const r = await call('DELETE', `/business-minutes/delete/${id}`); log('DELETE', id, r.status, brief(r.j)); return; }
  let d;
  if (process.env.PAYLOAD) d = JSON.parse(fs.readFileSync(DIR + '/' + process.env.PAYLOAD, 'utf8'));
  else { const g = await call('GET', '/business-minutes/' + src); if (g.status !== 200) { log('GET SRC', g.status, brief(g.j)); return; } d = g.j.data; }
  if (act === 'dump') { fs.writeFileSync(`${DIR}/out/src-${src}.json`, JSON.stringify(d, null, 2)); log('DUMP', d.docNo, d.docTypeCode, d.approvalStatus, d.method, d.processKey, 'attrs', JSON.stringify(d.attrs).slice(0, 3000)); log('GRID', JSON.stringify(d.gridAttrs).slice(0, 2000)); log('XREF', JSON.stringify(d.crossRefs)); return; }
  if (act === 'create') {
    const m = { ...d };
    for (const k of ['docHeaderId','docNo','approvalStatus','executionStatus','approvedDate','signatures','createdBy','createdAt','updatedBy','updatedAt','overdue','superseded','readOnlyRecord','canSign','canReassign','canChangeSigner','canChangeCancelUser','canReject','signedByCurrentUser','cancelLocked','cancelUser','cloneLocked','simSignRequired','extApprovalNo','extApprovalDate','extSendRef','extSentAt','signSubmitMode','currentFileKey','processInstanceId','branchKey']) delete m[k];
    m.attrs = { ...d.attrs }; for (const k of Object.keys(m.attrs)) if (/^(SIGN_SUBMIT_MODE|EXT_APPROVAL_|EXT_|SIGN_DATE$|DOC_NO$|EXEC_)/.test(k)) delete m.attrs[k];
    if (process.env.OVR) Object.assign(m.attrs, JSON.parse(process.env.OVR));
    if (process.env.GRIDOVR) { const o = JSON.parse(process.env.GRIDOVR); for (const g of Object.values(m.gridAttrs || {})) for (const row of (Array.isArray(g) ? g : [])) for (const k of Object.keys(o)) if (k in row) row[k] = o[k]; }
    m.crossRefs = (d.crossRefs || []).map((c) => ({ linkDocHeaderId: c.linkDocHeaderId, linkDocNo: c.linkDocNo, linkType: c.linkType, seqNo: c.seqNo }));
    if (process.env.SAVE_PAYLOAD) fs.writeFileSync(DIR + '/' + process.env.SAVE_PAYLOAD, JSON.stringify(d, null, 2));
    const c = await call('POST', '/business-minutes/create', m);
    log('CREATE', be, user, c.status, c.status === 200 ? JSON.stringify({ id: c.j.data.docHeaderId, no: c.j.data.docNo, st: c.j.data.approvalStatus, by: c.j.data.createdBy }) : brief(c.j));
    if (c.status === 200) fs.appendFileSync(TSV, [c.j.data.docHeaderId, c.j.data.docNo, d.docTypeCode, user, be, new Date().toISOString(), 'CHUA_XOA', process.env.TAG || ''].join('\t') + '\n');
  }
};
