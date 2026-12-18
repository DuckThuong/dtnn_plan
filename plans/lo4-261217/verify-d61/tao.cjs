// Tự tạo chứng từ Dự thảo cho E2E D61 bằng POST /business-minutes/create, sao từ chứng từ mẫu SRC, đổi kho bằng ATTRS=KEY=VAL;KEY=VAL.
// Cần ALLOW_WRITE=1 (api() của harness không bị chặn, nhưng giữ cờ cho rõ).  SRC=<id mẫu>  ATTRS=...  DRY=1: chỉ in payload.
module.exports = async ({ log, api }) => {
  const g = await api('GET', `/config-engine/api/business-minutes/${process.env.SRC}`);
  const d = g.body && g.body.data; if (!d) { log('GET lỗi', g.status); return; }
  for (const k of ['docHeaderId', 'docNo', 'signatures', 'crossRefs', 'createdAt', 'createdBy', 'canSign', 'canReassign', 'canChangeSigner', 'canReject', 'cancelLocked', 'cloneLocked', 'readOnlyRecord', 'superseded', 'overdue', 'signedByCurrentUser', 'simSignRequired']) delete d[k];
  d.approvalStatus = 'DuThao'; d.note = 'E2E T-461 D61 ' + (process.env.TAG || '');
  d.attrs = d.attrs || {};
  for (const kv of (process.env.ATTRS || '').split(';').filter(Boolean)) { const [k, v] = kv.split('='); d.attrs[k] = v; }
  d.attrs.NOTE = d.note;
  if (process.env.DRY === '1') { log('PAYLOAD', JSON.stringify(d).slice(0, 2500)); return; }
  const r = await api('POST', '/config-engine/api/business-minutes/create', d);
  log('CREATE', r.status, JSON.stringify(r.body).slice(0, 700));
};
