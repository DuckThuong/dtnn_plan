const fs = require('fs');
module.exports = async ({ api, log }) => {
  for (const id of (process.env.IDS || '').split(',').filter(Boolean)) {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/render-current-template`);
    if (r.status === 200 && r.buf) fs.writeFileSync(`${process.env.OUT}/${process.env.ENVTAG}-lnk-${id}-mau-hien-hanh.pdf`, r.buf);
    log(`CURTPL|${process.env.ENVTAG}|${id}|${r.status}|${r.type}|${r.buf ? r.buf.length : 0}`);
  }
};
