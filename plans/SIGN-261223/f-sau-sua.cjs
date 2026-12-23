// CHAN-DI sau sửa (23/12, BE local): Quản trị kho đơn vị đến mở Đổi người ký ở bước bên giao BBGN_k2 ⇒ 400 originOnly; BKCH đối chứng giữ như cũ.
// Chỉ đọc: GET options + GET chi tiết (cờ canChangeSigner). Không gọi change.
module.exports = async ({ api, log }) => {
  for (const id of (process.env.IDS || '23348,37125,37255').split(',').map(Number)) {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/signer-admin/options`);
    const d = (r.body && r.body.data) || {};
    const msg = JSON.stringify(r.body).slice(0, 400);
    log('OPTIONS', id, r.status, d.stepKey || '', 'n=' + (d.candidates || []).length, r.status === 200 ? '' : String(msg).slice(0, 300));
    const det = await api('GET', `/config-engine/api/business-minutes/${id}`);
    const dd = (det.body && det.body.data) || {};
    log('DETAIL', id, det.status, 'canChangeSigner=' + dd.canChangeSigner, 'status=' + dd.approvalStatus, 'type=' + dd.docTypeCode);
  }
};
