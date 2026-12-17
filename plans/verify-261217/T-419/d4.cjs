// D4-E2E: chép chứng từ hình thức khác (NHAP_CLKK_DK) -> create -> signer-plan -> (SUBMIT=1) Gửi duyệt INTERNAL; in trạng thái sau.
const fs = require('fs'); const CE = '/config-engine/api'; const TSV = __dirname + '/tao-moi.tsv';
module.exports = async ({ api, log }) => {
  const call = async (m, p, b) => { const r = await api(m, CE + p, b); return { status: r.status, j: r.body }; };
  let id = Number(process.env.NEW_ID || 0); let code = process.env.CODE || '';
  if (!id) {
    const d = (await call('GET', '/business-minutes/' + process.env.SRC)).j.data; code = d.docTypeCode || process.env.CODE; const m = { ...d };
    for (const k of ['docHeaderId','docNo','approvalStatus','executionStatus','approvedDate','signatures','createdBy','createdAt','updatedBy','updatedAt','overdue','superseded','readOnlyRecord','canSign','canReassign','canChangeSigner','canChangeCancelUser','canReject','signedByCurrentUser','cancelLocked','cancelUser','cloneLocked','simSignRequired','extApprovalNo','extApprovalDate','extSendRef','extSentAt','signSubmitMode','currentFileKey','processInstanceId']) delete m[k];
    m.attrs = { ...d.attrs }; for (const k of Object.keys(m.attrs)) if (/^(SIGN_SUBMIT_MODE|EXT_|SIGN_DATE$|DOC_NO$|EXEC_)/.test(k)) delete m.attrs[k];
    m.crossRefs = (d.crossRefs || []).map((c) => ({ linkDocHeaderId: c.linkDocHeaderId, linkDocNo: c.linkDocNo, linkType: c.linkType, seqNo: c.seqNo }));
    if (process.env.OVR) Object.assign(m.attrs, JSON.parse(process.env.OVR));
    const c = await call('POST', '/business-minutes/create', m);
    log('CREATE', c.status, c.status === 200 ? JSON.stringify({ id: c.j.data.docHeaderId, no: c.j.data.docNo, st: c.j.data.approvalStatus, by: c.j.data.createdBy }) : JSON.stringify(c.j).slice(0, 600));
    if (c.status !== 200) return; id = c.j.data.docHeaderId;
    fs.appendFileSync(TSV, ['DOC_HEADER', id, c.j.data.docNo, code, process.env.WHO || 'luong_chicuc3', new Date().toISOString(), 'D4-E2E ' + (process.env.NOTE || '')].join('\t') + '\n');
  }
  const p = await call('GET', `/business-minutes/${id}/signer-plan`);
  for (const st of ((p.j && p.j.data && p.j.data.steps) || [])) log('STEP', st.stepKey, st.stepName, st.signRole, 'default=' + JSON.stringify(st.defaultCandidates), 'must=' + st.mustChoose, 'err=' + (st.error || ''));
  log('SKIP?', JSON.stringify(Object.fromEntries(Object.entries((p.j && p.j.data) || {}).filter(([k]) => k !== 'steps' && k !== 'editors'))));
  const ch = await call('GET', `/business-minutes/${id}/submit-channel`); log('CHANNEL', ch.status, JSON.stringify(ch.j && ch.j.data));
  if (process.env.SUBMIT === '1') {
    const body = { signSubmitMode: 'INTERNAL' }; if (process.env.SIGNERS) body.signers = JSON.parse(process.env.SIGNERS);
    const s = await call('PUT', `/business-minutes/${id}/submit`, body); log('SUBMIT INTERNAL', s.status, JSON.stringify(s.j).slice(0, 500));
    const d2 = (await call('GET', `/business-minutes/${id}`)).j.data; log('SAU', d2.docNo, 'approvalStatus=' + d2.approvalStatus, 'mode=' + d2.signSubmitMode, 'signatures=' + JSON.stringify((d2.signatures || []).map((x) => [x.signRole, x.signerUsername || x.username, x.status])));
  }
};
