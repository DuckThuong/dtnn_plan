// D5: BKCH hình thức khác (NHAP_KHAC) chép từ 38199, Ngày lập hôm nay, KHÔNG có Giám sát -> signer-plan / submit-channel / (SUBMIT=1) Gửi duyệt INTERNAL.
const fs = require('fs'); const CE = '/config-engine/api'; const TSV = __dirname + '/tao-moi.tsv';
module.exports = async ({ api, log }) => {
  const call = async (m, p, b) => { const r = await api(m, CE + p, b); return { status: r.status, j: r.body }; };
  let id = Number(process.env.NEW_ID || 0);
  if (!id) {
    const g = await call('GET', '/business-minutes/' + (process.env.SRC || 38199)); const d = g.j.data; const m = { ...d };
    for (const k of ['docHeaderId','docNo','approvalStatus','executionStatus','approvedDate','signatures','createdBy','createdAt','updatedBy','updatedAt','overdue','superseded','readOnlyRecord','canSign','canReassign','canChangeSigner','canChangeCancelUser','canReject','signedByCurrentUser','cancelLocked','cancelUser','cloneLocked','simSignRequired','extApprovalNo','extApprovalDate','extSendRef','extSentAt','signSubmitMode','currentFileKey','processInstanceId']) delete m[k];
    m.attrs = { ...d.attrs }; for (const k of Object.keys(m.attrs)) if (/^(SIGN_SUBMIT_MODE|EXT_APPROVAL_|EXT_|SIGN_DATE$|DOC_NO$|EXEC_)/.test(k)) delete m.attrs[k];
    m.attrs.DOC_DATE = process.env.DOCDATE || new Date().toISOString().slice(0, 10);
    if (process.env.OVR) Object.assign(m.attrs, JSON.parse(process.env.OVR)); if (process.env.DUMPSRC) log('GRID', JSON.stringify(d.gridAttrs).slice(0,800));
    for (const k of (process.env.DROP || 'SUPERVISOR_NAME,SUPERVISOR_USER').split(',').filter(Boolean)) delete m.attrs[k];
    m.crossRefs = (d.crossRefs || []).map((c) => ({ linkDocHeaderId: c.linkDocHeaderId, linkDocNo: c.linkDocNo, linkType: c.linkType, seqNo: c.seqNo }));
    const q = ['GOODS_ID','LOT_ID','WAREHOUSE_ID','DOC_DATE','GOODS_CATEGORY_CODE'].map((k) => `p.${k}=${encodeURIComponent(m.attrs[k] ?? '')}`).join('&');
    const u = await call('GET', `/business-minutes/field-options?code=BKCH&fieldKey=UOM&${q}`); const uom = u.j && Array.isArray(u.j.data) && u.j.data[0];
    if (uom) m.attrs.UOM = String(uom.value); else delete m.attrs.UOM;
    const c = await call('POST', '/business-minutes/create', m);
    log('CREATE', c.status, c.status === 200 ? JSON.stringify({ id: c.j.data.docHeaderId, no: c.j.data.docNo, st: c.j.data.approvalStatus, SUP: c.j.data.attrs.SUPERVISOR_NAME ?? null }) : JSON.stringify(c.j).slice(0, 600));
    if (c.status !== 200) return; id = c.j.data.docHeaderId;
    fs.appendFileSync(TSV, ['DOC_HEADER', id, c.j.data.docNo, 'BKCH', process.env.WHO || 'luong_chicuc3', new Date().toISOString(), (process.env.NOTE||'T-430 BKCH khac, Giam sat nhap tay')].join('\t') + '\n');
  }
  log('ID', id);
  const p = await call('GET', `/business-minutes/${id}/signer-plan`);
  for (const st of ((p.j && p.j.data && p.j.data.steps) || [])) log('STEP', st.stepKey, st.stepName, st.signRole, 'default=' + st.defaultUsername, 'n=' + (st.optionUsernames || []).length, 'skipped=' + st.skipped, 'cand=' + JSON.stringify(st.defaultCandidates || []).slice(0, 200));
  log('PLAN-RAW', JSON.stringify(p.j).slice(0, 1200));
  const ch = await call('GET', `/business-minutes/${id}/submit-channel`); log('CHANNEL', ch.status, JSON.stringify(ch.j).slice(0, 300));
  if (process.env.SUBMIT === '1') { const s = await call('PUT', `/business-minutes/${id}/submit`, { signSubmitMode: 'INTERNAL' }); log('SUBMIT INTERNAL', s.status, JSON.stringify(s.j).slice(0, 600));
    const g2 = await call('GET', `/business-minutes/${id}`); const d2 = g2.j.data; log('SAU', d2.docNo, d2.approvalStatus, d2.signSubmitMode, 'SUP=', d2.attrs.SUPERVISOR_NAME ?? null); }
};




