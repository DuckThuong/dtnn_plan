// Chỉ đọc: GET QĐ 36692 (312/QĐ-DTNN) + 38316, hình thức gửi duyệt, cờ cancelLocked.
const fs = require('fs'); const OUT = __dirname + '/../out'; fs.mkdirSync(OUT, { recursive: true });
module.exports = async ({ api, log }) => {
  for (const id of [36692, 38316, 36770]) {
    const g = await api('GET', `/config-engine/api/business-minutes/${id}`);
    fs.writeFileSync(`${OUT}/doc-${id}.json`, JSON.stringify(g.body, null, 2));
    const d = g.body && g.body.data;
    log('GET', id, g.status, d && JSON.stringify({ no: d.docNo, ap: d.approvalStatus, cancelLocked: d.cancelLocked, mode: d.signSubmitMode, refs: d.crossRefs && d.crossRefs.map((c) => c.linkType + ':' + c.linkDocHeaderId) }));
  }
  const m = await api('GET', '/config-engine/api/business-minutes/approval-methods?id=36692');
  log('approval-methods', m.status, JSON.stringify(m.body && m.body.data));
};
