// Dựng PDF theo mẫu hiện hành (GET render-current-template, không ghi) cho danh sách TYPE:ID
const fs = require('fs');
module.exports = async ({ api, log }) => {
  for (const item of (process.env.IDS || '').split(',').filter(Boolean)) {
    const [type, id] = item.split(':');
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/render?view=true`);
    if (r.status === 200 && r.buf) fs.writeFileSync(`${process.env.OUT}/${process.env.ENVTAG}-${type}-${id}-xem-van-ban.pdf`, r.buf);
    log(`CURTPL|${process.env.ENVTAG}|${type}|${id}|${r.status}|${r.type}|${r.buf ? r.buf.length : 0}|${r.status !== 200 ? JSON.stringify(r.body).slice(0, 300) : ''}`);
  }
};
