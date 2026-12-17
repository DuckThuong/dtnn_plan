const fs=require('fs');
module.exports = async ({ api, log }) => {
  const r = await api('GET', '/config-engine/api/business-minutes/37878');
  log('status', r.status);
  fs.writeFileSync(__dirname + '/probe-37878.json', JSON.stringify(r.body, null, 1));
  const t = await api('GET', '/config-engine/api/business-minutes/37875/decision-tree');
  fs.writeFileSync(__dirname + '/probe-tree-37875.json', JSON.stringify(t.body, null, 1));
  log('tree', t.status);
};

