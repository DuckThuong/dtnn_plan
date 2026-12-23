// PM-2561 có ghi (ALLOW_WRITE=1, BE local): ACT=plan|create|submit|approve|reject|delete|show trên chứng từ thử do mình tạo.
// create: chép LNK nguồn SRC (mặc định 11840) thành Dự thảo; submit INTERNAL; approve chân 1 (PIN); reject ở chân 2 cùng user.
const fs = require('fs'); const CE = '/config-engine/api'; const TSV = __dirname + '/tao-moi.tsv';
module.exports = async ({ api, log }) => {
  const call = async (m, p, b) => { const r = await api(m, CE + p, b); return { status: r.status, j: r.body }; };
  const brief = (j) => JSON.stringify(j && (j.detail || j.message || j.errorCode) ? { code: j.errorCode || j.code, msg: j.detail || j.message } : j).slice(0, 500);
  const act = process.env.ACT || 'show'; let id = Number(process.env.NEW_ID || 0);
  const show = async (tag) => { const d = (await call('GET', `/business-minutes/${id}`)).j.data;
    log(tag, JSON.stringify({ id, no: d.docNo, type: d.docTypeCode, st: d.approvalStatus, mode: d.signSubmitMode, canSign: d.canSign, canReject: d.canReject, signedByCurrentUser: d.signedByCurrentUser }));
    const p = await call('GET', `/business-minutes/${id}/signer-plan`);
    for (const st of (p.j && p.j.data && p.j.data.steps) || []) log('  STEP', st.stepKey, st.stepName, st.signRole, 'default=' + st.defaultUsername, 'sel=' + (st.selectedUsername ?? ''), 'n=' + (st.optionUsernames || []).length, 'mine=' + JSON.stringify((st.optionUsernames || []).filter((u) => /^(admin_dtnn|thuong_test|luong_|thukho_kv3)/.test(u))), 'state=' + (st.status ?? st.state ?? st.signed ?? ''));
    return d; };
  if (act === 'plan') { id = Number(process.env.SRC || 11840); await show('NGUON'); return; }
  if (act === 'create') {
    const src = Number(process.env.SRC || 11840); const d = (await call('GET', '/business-minutes/' + src)).j.data; const m = { ...d };
    for (const k of ['docHeaderId','docNo','approvalStatus','executionStatus','approvedDate','signatures','createdBy','createdAt','updatedBy','updatedAt','overdue','superseded','readOnlyRecord','canSign','canReassign','canChangeSigner','canChangeCancelUser','canReject','signedByCurrentUser','cancelLocked','cancelUser','cloneLocked','simSignRequired','extApprovalNo','extApprovalDate','extSendRef','extSentAt','signSubmitMode','currentFileKey','processInstanceId']) delete m[k];
    m.attrs = { ...d.attrs }; for (const k of Object.keys(m.attrs)) if (/^(SIGN_SUBMIT_MODE|EXT_APPROVAL_|EXT_|SIGN_DATE$|DOC_NO$|EXEC_)/.test(k)) delete m.attrs[k];
    m.attrs.DOC_DATE = new Date().toISOString().slice(0, 10);
    if (process.env.DUMP) { log('ATTRS', JSON.stringify(d.attrs).slice(0, 2500)); log('GRID', JSON.stringify(d.gridAttrs).slice(0, 2500)); return; }
    if (process.env.GRIDOVR) { const o = JSON.parse(process.env.GRIDOVR); for (const g of Object.values(m.gridAttrs || {})) for (const row of (Array.isArray(g) ? g : [])) for (const k of Object.keys(o)) if (k in row) row[k] = o[k]; }
    if (process.env.OVR) Object.assign(m.attrs, JSON.parse(process.env.OVR));
    m.crossRefs = (d.crossRefs || []).map((c) => ({ linkDocHeaderId: c.linkDocHeaderId, linkDocNo: c.linkDocNo, linkType: c.linkType, seqNo: c.seqNo }));
    const c = await call('POST', '/business-minutes/create', m);
    log('CREATE', c.status, c.status === 200 ? JSON.stringify({ id: c.j.data.docHeaderId, no: c.j.data.docNo, st: c.j.data.approvalStatus }) : brief(c.j));
    if (c.status !== 200) return; id = c.j.data.docHeaderId;
    fs.appendFileSync(TSV, ['DOC_HEADER', id, c.j.data.docNo, d.docTypeCode, 'admin_dtnn', new Date().toISOString(), `PM-2561 E2E chep tu ${src}`].join('\t') + '\n');
    await show('SAU-CREATE'); return;
  }
  if (!id) { log('Thiếu NEW_ID'); return; }
  if (act === 'signers') { const r = await call('PUT', `/business-minutes/${id}/signers`, JSON.parse(process.env.SIGNERS || '{}')); log('SIGNERS', r.status, brief(r.j)); }
  if (act === 'submit') { const r = await call('PUT', `/business-minutes/${id}/submit`, { signSubmitMode: 'INTERNAL' }); log('SUBMIT', r.status, brief(r.j)); }
  if (act === 'approve') { const r = await call('PUT', `/business-minutes/${id}/approve`, { pin: process.env.PIN || '123456' }); log('APPROVE', r.status, brief(r.j)); }
  if (act === 'reject') { const r = await call('PUT', `/business-minutes/${id}/reject`, { reason: 'PM-2561 E2E: da ky chan truoc, tu choi o chan sau' }); log('REJECT', r.status, brief(r.j)); }
  if (act === 'delete') { const r = await call('DELETE', `/business-minutes/delete/${id}`); log('DELETE', r.status, brief(r.j)); return; }
  await show('SAU-' + act.toUpperCase());
};
