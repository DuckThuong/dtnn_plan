#!/usr/bin/env node
/* Chỉ đọc: gọi POST /grid-rows (BBGN, GOODS) với attrs của phiếu mẫu để xem nguồn dòng hàng. */
'use strict';
const { call } = require('../../../tools/dev-sql-runner/dev-api.js');
const P = '/config-engine/api/business-minutes';
(async () => {
  const id = process.argv[2];
  const d = JSON.parse((await call('GET', P + '/' + id)).text).data;
  const r = await call('POST', P + '/grid-rows', { code: 'BBGN', gridKey: 'GOODS', params: d.attrs });
  console.log(id, 'method', d.method, 'contract', d.attrs.CONTRACT_NO, 'lot', d.attrs.LOT_ID, 'grid hiện tại', JSON.stringify(d.gridAttrs.GOODS));
  console.log('grid-rows HTTP', r.status, r.text.slice(0, 1500));
})().catch((e) => { console.error('LỖI: ' + e.message); process.exit(1); });
