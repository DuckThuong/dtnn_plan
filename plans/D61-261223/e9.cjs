// #9 D61 E2E (ghi trên bản thử do admin_dtnn tự lập, anh duyệt 23/12): ACT=dump (SRC) | create (chép out/src-SRC.json) | submit (ID) | get (ID) | delete (ID)
const fs = require('fs'); const CE = '/config-engine/api'; const DIR = __dirname;
module.exports = async ({ api, log }) => {
  const be = process.env.CE_LOCAL ? 'LOCAL' : 'DEV-CU'; const act = process.env.ACT; const id = Number(process.env.ID || 0); const src = process.env.SRC;
  const brief = (r) => JSON.stringify({ msg: r.body?.detail || r.body?.message, errs: r.body?.errors || r.body?.data?.errors }).slice(0, 500);
  if (act === 'dump') { const g = await api('GET', `${CE}/business-minutes/${src}`); fs.writeFileSync(`${DIR}/out/src-${src}.json`, JSON.stringify(g.body?.data, null, 2)); log('DUMP', g.status, g.body?.data?.docNo, JSON.stringify(g.body?.data?.attrs).slice(0, 1500)); return; }
  if (act === 'get') { const g = await api('GET', `${CE}/business-minutes/${id}`); const d = g.body?.data || {}; log('GET', be, id, g.status, d.docNo, d.approvalStatus, d.createdBy, 'deliverer', d.attrs?.DELIVERER_WAREHOUSE_ID); return; }
  if (act === 'delete') { const r = await api('DELETE', `${CE}/business-minutes/delete/${id}`); log('DELETE', be, id, r.status, brief(r)); return; }
  if (act === 'submit') { const r = await api('PUT', `${CE}/business-minutes/${id}/submit`, { signSubmitMode: 'INTERNAL' }); log('SUBMIT', be, id, r.status, r.status === 200 ? JSON.stringify({ st: r.body?.data?.approvalStatus }) : brief(r)); return; }
  if (act === 'create') {
    const d = JSON.parse(fs.readFileSync(`${DIR}/out/src-${src}.json`, 'utf8'));
    const m = { ...d }; for (const k of ['docHeaderId', 'docNo', 'approvalStatus', 'executionStatus', 'approvedDate', 'signatures', 'createdBy', 'createdAt', 'updatedBy', 'updatedAt', 'processInstanceId', 'branchKey', 'extSendRef', 'extSentAt', 'signSubmitMode', 'currentFileKey', 'canSign', 'canReassign', 'canChangeSigner', 'canChangeCancelUser', 'canReject', 'signedByCurrentUser', 'readOnlyRecord', 'cancelLocked', 'cloneLocked', 'overdue', 'superseded']) delete m[k];
    m.attrs = { ...d.attrs }; for (const k of Object.keys(m.attrs)) if (/^(SIGN_SUBMIT_MODE|EXT_|DOC_NO$)/.test(k)) delete m.attrs[k]; m.attrs.DOC_DATE = '2026-12-23'; if (process.env.OVR) Object.assign(m.attrs, JSON.parse(process.env.OVR)); for (const k of (process.env.DEL || '').split(',').filter(Boolean)) delete m.attrs[k];
    m.crossRefs = (d.crossRefs || []).map((c) => ({ linkDocHeaderId: c.linkDocHeaderId, linkDocNo: c.linkDocNo, linkType: c.linkType, seqNo: c.seqNo }));
    if (process.env.XREF) m.crossRefs = JSON.parse(process.env.XREF);
    const c = await api('POST', `${CE}/business-minutes/create`, m); const x = c.body?.data || {};
    log('CREATE', be, c.status, x.docHeaderId, x.docNo, x.approvalStatus, x.createdBy, 'deliverer', x.attrs?.DELIVERER_WAREHOUSE_ID, c.status === 200 ? '' : brief(c));
    if (c.status === 200) fs.appendFileSync(`${DIR}/tao-moi.tsv`, [x.docHeaderId, x.docNo, x.docTypeCode, x.createdBy, be, new Date().toISOString(), 'CHUA_XOA'].join('\t') + '\n');
  }
};
