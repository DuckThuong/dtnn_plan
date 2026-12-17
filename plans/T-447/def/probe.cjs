// T-449 thăm dò: hình dạng response decision-tree (chỉ đọc).
module.exports = async ({ api, log }) => {
  for (const id of (process.env.IDS || '36097').split(',')) {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/decision-tree`);
    log('### id', id, 'status', r.status);
    const d = r.body && (r.body.data || r.body);
    log('keys', Object.keys(d || {}).join(','));
    log(JSON.stringify(d).slice(0, 1800));
  }
};
