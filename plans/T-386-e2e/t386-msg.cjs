module.exports = async ({ api, log }) => {
  for (const p of ['/config-engine/api/business-minutes/37255/signer-plan', '/config-engine/api/business-minutes/37255/signer-admin/options']) {
    const r = await api('GET', p);
    log(p, r.status, r.buf.toString('utf8').slice(0, 400));
  }
};
