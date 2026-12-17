// T-357 hồi quy LNK: ký ngoài Ngày phê duyệt tương lai (2026-12-20) ⇒ ghi câu báo thật. Bị chặn nên không đổi dữ liệu.
const fs = require('fs');
const CE = process.env.CE_LOCAL + '/api';
module.exports = async function s({ ctx, log, auth }) {
  const r0 = await ctx.request.fetch(`${CE}/documents/upload`, { method: 'POST', headers: { authorization: auth },
    multipart: { document: { name: 'document.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ documentName: 'E2E-T357-LNK', documentNo: 'E2E-T357-LNK', issueDate: '2026-12-16' })) },
      files: { name: 'e2e-t357.pdf', mimeType: 'application/pdf', buffer: fs.readFileSync(process.env.PDF) } } });
  const docId = JSON.parse((await r0.body()).toString('utf8')).data.documentId;
  for (const id of (process.env.LNKS || '37402,37418,30549,36093').split(',').map(Number)) {
    for (const date of ['2026-12-20', '2026-12-16']) {
      if (date === '2026-12-16' && process.env.VALID !== '1') continue;
      const r = await ctx.request.fetch(`${CE}/business-minutes/${id}/submit`, { method: 'PUT', headers: { authorization: auth, 'content-type': 'application/json' },
        data: { signSubmitMode: 'EXTERNAL', extApprovalNo: 'E2E-T357-' + id, extApprovalDate: date, documentIds: [docId] } });
      const t = (await r.body()).toString('utf8'); let j = null; try { j = JSON.parse(t); } catch { /* */ }
      log(`LNK ${id} | PUT /business-minutes/${id}/submit extApprovalDate=${date} ⇒ HTTP ${r.status()} | message: ${JSON.stringify(j ? (j.detail || j.message) : t.slice(0, 200))}`);
    }
  }
};
