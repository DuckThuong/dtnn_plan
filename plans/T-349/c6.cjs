const { mk } = require('./lib.cjs');
module.exports = async (c) => { const { log } = c; const api = mk(c);
  const r = await api('GET','/config-engine/api/business-minutes/37875/finish-execution/check?branchUnitId=90055');
  log('E1', r.status, JSON.stringify(r.body).slice(0,700)); };
