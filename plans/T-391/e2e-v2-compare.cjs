// So danh sach thu kho API (e2e-v2-found.json) voi SELECT WAREHOUSE_PERMISSION (e2e-v2-sql-names.txt).
const fs = require('fs'); const path = require('path');
const s = new Set(fs.readFileSync(path.join(__dirname, 'e2e-v2-sql-names.txt'), 'utf8').trim().split('|'));
const f = require('./e2e-v2-found.json');
for (const k of ['B-21637', 'B-36703', 'B-19679']) {
  const a = new Set(f[k].keeperName.split(', '));
  console.log(k, 'api', a.size, 'sql', s.size, 'thieu', JSON.stringify([...s].filter((x) => !a.has(x))), 'thua', JSON.stringify([...a].filter((x) => !s.has(x))));
}
