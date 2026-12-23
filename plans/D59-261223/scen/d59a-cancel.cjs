// GHI (chỉ 1 request): thử Hủy 410/QĐ-CDTNN (38554, do chính E2E này tạo, Đã duyệt) — kỳ vọng 400 resolutionNotCancellable.
const fs = require('fs'); const OUT = __dirname + '/../out';
module.exports = async ({ ctx, api, log, auth }) => {
  const before = (await api('GET', '/config-engine/api/business-minutes/38554')).body.data;
  log('TRƯỚC', JSON.stringify({ ap: before.approvalStatus, cancelLocked: before.cancelLocked }));
  const url = process.env.CE_LOCAL + '/api/business-minutes/38554/cancel';
  const r = await ctx.request.fetch(url, { method: 'PUT', headers: { authorization: auth, 'content-type': 'application/json', 'X-Doc-Screen': 'DOCUMENT_MANAGEMENT' },
    data: { reason: 'E2E D59-a: thử Hủy QĐ xử lý chênh lệch Đã duyệt (phải bị chặn)', confirmFollowers: false } });
  const body = (await r.body()).toString('utf8');
  fs.writeFileSync(`${OUT}/d59a-cancel-response.json`, body);
  log('PUT', url, '→', r.status(), body.slice(0, 600));
  const after = (await api('GET', '/config-engine/api/business-minutes/38554')).body.data;
  log('SAU', JSON.stringify({ ap: after.approvalStatus, cancelLocked: after.cancelLocked }));
};
