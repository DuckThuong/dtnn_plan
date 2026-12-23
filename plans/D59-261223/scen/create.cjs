// GHI THẬT (BE local :8104 → DB DEV): lập bản THAY THẾ cho QĐ xử lý chênh lệch 309/QĐ-DTNN (id 36629; lần 1 thử 312/QĐ-DTNN id 36692 bị chặn hàng cấp cha), trình ký NGOÀI
// (EXTERNAL = "Cập nhật kết quả duyệt ngoài") ⇒ Đã duyệt ngay. Không gửi QLVB. Chạy 1 lần: có created.json thì dừng.
const fs = require('fs'); const OUT = __dirname + '/../out';
const CE = process.env.CE_LOCAL + '/api'; const TODAY = '2026-12-23';
const OLD_ID = Number(process.env.OLD_ID || 36629), OLD_NO = process.env.OLD_NO || '309/QĐ-DTNN';
module.exports = async ({ ctx, api, log, auth }) => {
  if (fs.existsSync(`${OUT}/created.json`)) { log('ĐÃ TẠO TRƯỚC ĐÓ', fs.readFileSync(`${OUT}/created.json`, 'utf8')); return; }
  const stop = (step, r) => { log('FAIL', step, r.status, JSON.stringify(r.body).slice(0, 1200)); throw new Error('dừng ở ' + step); };
  const g = await api('GET', `/config-engine/api/business-minutes/${OLD_ID}`);
  if (g.status !== 200) stop('GET old', g);
  const d = g.body.data;
  const m = { ...d };
  for (const k of ['docHeaderId', 'docNo', 'approvalStatus', 'executionStatus', 'approvedDate', 'signatures', 'createdBy', 'createdAt', 'updatedBy', 'updatedAt',
    'overdue', 'superseded', 'readOnlyRecord', 'canSign', 'canReassign', 'canChangeSigner', 'canChangeCancelUser', 'canReject', 'signedByCurrentUser',
    'cancelLocked', 'cancelUser', 'cloneLocked', 'simSignRequired', 'extApprovalNo', 'extApprovalDate', 'extSendRef', 'extSentAt', 'signSubmitMode']) delete m[k];
  m.attrs = { ...d.attrs };
  for (const k of ['SIGN_SUBMIT_MODE', 'EXT_APPROVAL_NO', 'EXT_APPROVAL_DATE', 'EXT_APPROVAL_UPDATED_BY', 'DOC_NO']) delete m.attrs[k];
  for (const k of Object.keys(m.attrs)) if (k.startsWith('EXEC_')) delete m.attrs[k];
  m.attrs.REPLACED_DOC_NO = OLD_NO;
  m.attrs.DOC_DATE = TODAY;
  m.attrs.ABSTRACT = '[E2E-D59 Claude 23/12] Thay thế ' + OLD_NO + ' — QĐ xử lý chênh lệch kiểm kê (kiểm tra đảo bút toán)';
  m.abstractText = m.attrs.ABSTRACT;
  m.crossRefs = [
    ...(d.crossRefs || []).filter((c) => c.linkType === 'DECISION').map((c) => ({ linkDocHeaderId: c.linkDocHeaderId, linkDocNo: c.linkDocNo, linkType: c.linkType, seqNo: c.seqNo })),
    { linkDocHeaderId: OLD_ID, linkDocNo: OLD_NO, linkType: 'REPLACED_DOC', seqNo: 1 }];
  m.categoryCode = m.attrs.GOODS_CATEGORY_CODE;
  fs.writeFileSync(`${OUT}/create-request.json`, JSON.stringify(m, null, 2));
  // Văn bản ký ngoài (PDF thử tự sinh)
  const up = await ctx.request.fetch(`${CE}/documents/upload`, { method: 'POST', headers: { authorization: auth },
    multipart: { document: { name: 'document.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ documentName: 'E2E-D59-261223', documentNo: 'E2E-D59-261223', issueDate: TODAY })) },
      files: { name: 'e2e-d59.pdf', mimeType: 'application/pdf', buffer: fs.readFileSync(__dirname + '/e2e-d59.pdf') } } });
  const uj = JSON.parse((await up.body()).toString('utf8'));
  if (up.status() !== 200) stop('upload', { status: up.status(), body: uj });
  const documentId = uj.data && (uj.data.documentId || uj.data.id);
  log('upload → documentId', documentId, 'url', `${CE}/documents/upload`);
  const resp = await ctx.request.fetch(`${CE}/business-minutes/save-and-submit`, { method: 'POST',
    headers: { authorization: auth, 'content-type': 'application/json', 'X-Doc-Screen': 'DOCUMENT_MANAGEMENT' },
    data: { minutes: m, submit: { signSubmitMode: 'EXTERNAL', extApprovalNo: 'E2E-D59-261223', extApprovalDate: TODAY, documentIds: [documentId] } } });
  const r = { status: resp.status(), body: JSON.parse((await resp.body()).toString('utf8')) };
  log('save-and-submit url', `${CE}/business-minutes/save-and-submit`, 'status', r.status);
  if (r.status !== 200) stop('save-and-submit', r);
  const s = r.body.data;
  fs.writeFileSync(`${OUT}/created.json`, JSON.stringify({ id: s.docHeaderId, docNo: s.docNo, approval: s.approvalStatus, documentId }, null, 2));
  log('CREATED', JSON.stringify({ id: s.docHeaderId, docNo: s.docNo, approval: s.approvalStatus, cancelLocked: s.cancelLocked }));
};
