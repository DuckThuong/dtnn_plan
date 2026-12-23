module.exports = async ({ api, log }) => {
  for (const id of (process.env.IDS || '').split(',')) { const r = await api('GET', `/config-engine/api/business-minutes/${id}/submit-channel`); log('CHANNEL', id, r.status, JSON.stringify(r.body?.data ?? r.body).slice(0, 400)); }
};
