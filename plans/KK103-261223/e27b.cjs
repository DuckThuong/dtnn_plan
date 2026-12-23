// #27 ② E2E (ghi trên bản thử do chính tài khoản lập): ACT=create (chép SRC) | stale (lưu lại ID với lưới sai) | get | delete.
const fs = require('fs'); const CE = '/config-engine/api'; const DIR = __dirname;
module.exports = async ({ api, log }) => {
  const be = process.env.CE_LOCAL ? 'LOCAL' : 'DEV-CU'; const act = process.env.ACT; const id = Number(process.env.ID || 0);
  const brief = (r) => JSON.stringify(r.body && r.body.data ? '' : { msg: r.body?.detail || r.body?.message, errs: r.body?.errors || r.body?.data?.errors }).slice(0, 600);
  const grid = (d) => JSON.stringify((d.gridAttrs?.STOCKTAKE_RESULT || []).map((r) => [r.BBKK_DOC_NO, r.LOT_NAME, r.BOOK_QTY, r.ACTUAL_QTY, r.DIFFERENCE_QTY]));
  if (act === 'get') { const g = await api('GET', `${CE}/business-minutes/${id}`); const d = g.body?.data || {}; log('GET', be, id, g.status, d.docNo, d.approvalStatus, d.createdBy, 'grid', grid(d), 'sum', d.attrs?.NH_SUM_STOCKTAKE_RESULT_ACTUAL_QTY); return; }
  if (act === 'delete') { const r = await api('DELETE', `${CE}/business-minutes/delete/${id}`); log('DELETE', be, id, r.status, brief(r)); return; }
  if (act === 'create') {
    const d = JSON.parse(fs.readFileSync(`${DIR}/../DTKHAC-261223/out/src-${process.env.SRC}.json`, 'utf8'));
    const m = { ...d }; for (const k of ['docHeaderId', 'docNo', 'approvalStatus', 'executionStatus', 'approvedDate', 'signatures', 'createdBy', 'createdAt', 'updatedBy', 'updatedAt', 'cancelReason', 'cancelledBy', 'cancelledAt', 'processInstanceId', 'branchKey', 'extSendRef', 'extSentAt', 'signSubmitMode', 'currentFileKey']) delete m[k];
    m.attrs = { ...d.attrs }; delete m.attrs.SIGN_SUBMIT_MODE; delete m.attrs.DOC_NO; m.attrs.DOC_DATE = '2026-12-23';
    m.crossRefs = (d.crossRefs || []).map((c) => ({ linkDocHeaderId: c.linkDocHeaderId, linkDocNo: c.linkDocNo, linkType: c.linkType, seqNo: c.seqNo }));
    const c = await api('POST', `${CE}/business-minutes/create`, m); const x = c.body?.data || {};
    log('CREATE', be, c.status, x.docHeaderId, x.docNo, x.approvalStatus, x.createdBy, c.status === 200 ? '' : brief(c));
    if (c.status === 200) fs.appendFileSync(`${DIR}/tao-moi.tsv`, [x.docHeaderId, x.docNo, x.docTypeCode, x.createdBy, be, new Date().toISOString(), 'CHUA_XOA'].join('\t') + '\n');
    return;
  }
  if (act === 'stale') {
    const g = await api('GET', `${CE}/business-minutes/${id}`); const d = g.body.data;
    const m = { ...d }; for (const k of ['signatures', 'canSign', 'canReassign', 'canChangeSigner', 'canChangeCancelUser', 'canReject', 'signedByCurrentUser', 'readOnlyRecord', 'overdue', 'superseded']) delete m[k];
    m.gridAttrs = { ...d.gridAttrs, STOCKTAKE_RESULT: (d.gridAttrs.STOCKTAKE_RESULT || []).map((r) => ({ ...r, ACTUAL_QTY: '999', DIFFERENCE_QTY: '-1001' })) };
    log('SEND', be, id, 'grid', grid(m));
    const u = await api('PUT', `${CE}/business-minutes/update`, m);
    log('UPDATE', be, id, u.status, u.status === 200 ? '' : brief(u));
  }
};
