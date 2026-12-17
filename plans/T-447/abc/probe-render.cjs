module.exports = async ({ api, log }) => {
  const r = await api('GET', '/config-engine/api/business-minutes/render?code=QDNH&method=NHAP_DCNB&direction=IMPORT');
  const d = r.body && (r.body.data || r.body);
  log('status', r.status, 'keys', Object.keys(d||{}).join(','));
  const s = JSON.stringify(d);
  log('len', s.length);
  log(s.slice(0, 6000));
};
