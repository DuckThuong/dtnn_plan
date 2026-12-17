module.exports = async ({ api, log }) => {
  const g = await api('GET', '/config-engine/api/business-minutes/' + (process.env.SRC || '38199'));
  const d = g.body && g.body.data; log('HTTP', g.status);
  if (!d) return log(JSON.stringify(g.body).slice(0, 300));
  log('no', d.docNo, d.approvalStatus, d.signSubmitMode, 'method', d.method, 'process', d.processKey);
  log('attrs', JSON.stringify(d.attrs).slice(0, 1500));
  log('grids', Object.keys(d.gridAttrs || {}).join(','));
};
