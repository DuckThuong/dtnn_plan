// #26 KT-97 E2E chỉ đọc (A/B: chạy 1 lần với CE_LOCAL = BE mới, 1 lần không có CE_LOCAL = BE DEV cũ).
// ② Dự thảo chiều nhập của nhánh đã Kết thúc: chi tiết + danh sách trả finishedDeleteAllowed / readOnlyRecord.
// ③ Serial PNK Dự thảo của nhánh đã Kết thúc: import-serial/vouchers trả serialEditable=false.
module.exports = async ({ api, log, page, BASE }) => {
  const ids = (process.env.DOC_IDS || '').split(',').filter(Boolean).map(Number);
  for (const id of ids) {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}`);
    const d = (r.body && r.body.data) || {};
    log('DETAIL', id, r.status, d.docTypeCode, d.docNo, 'status=' + d.approvalStatus,
      'finishedDeleteAllowed=' + d.finishedDeleteAllowed, 'readOnly=' + (d.readOnly ?? d.readOnlyRecord),
      r.status === 200 ? '' : JSON.stringify(r.body).slice(0, 300));
    const f = await api('GET', `/config-engine/api/business-minutes/render?code=${encodeURIComponent(d.docTypeCode || '')}&id=${id}`);
    const fd = (f.body && f.body.data) || {};
    const pick = (o) => o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([k]) => /finished|readOnly|locked|canEdit|canSubmit|canDelete|viewOnly/i.test(k))) : {};
    log('RENDER', id, f.status, JSON.stringify({ ...pick(fd), ...pick(fd.record), ...pick(fd.meta) }).slice(0, 400));
  }
  const decision = process.env.DECISION_NO;
  if (decision) {
    const r = await api('GET', `/config-engine/api/business-minutes/import-serial/vouchers?decisionNo=${encodeURIComponent(decision)}`);
    for (const row of ((r.body && r.body.data) || [])) {
      log('VOUCHER', r.status, row.docNo, 'status=' + row.approvalStatus, 'serialEditable=' + row.serialEditable);
    }
    if (r.status !== 200) log('VOUCHER-ERR', r.status, JSON.stringify(r.body).slice(0, 300));
  }
};
