const fs=require('fs'); const { mk } = require('./lib.cjs');
module.exports = async (c) => {
  const { log } = c; const api = mk(c);
  const o = (await api('GET','/config-engine/api/business-minutes/37878')).body.data;
  const n = (await api('GET','/config-engine/api/business-minutes/38178')).body.data;
  log('OLD', o.docNo, o.approvalStatus, 'superseded=', o.superseded, 'readOnly=', o.readOnlyRecord);
  log('NEW', n.docNo, n.approvalStatus, 'superseded=', n.superseded);
  const t = (await api('GET','/config-engine/api/business-minutes/37875/decision-tree')).body.data;
  fs.writeFileSync(__dirname+'/tree-after.json', JSON.stringify(t,null,1));
  for (const b of t.branches) { log('BRANCH', b.branchName, 'ended=',b.ended,'started=',b.started);
    log(' decisions:', b.decisions.map(d=>`${d.docNo}[${d.approvalStatus}|expired=${d.expired}|open=${d.branchOpening}]`).join(' , '));
    log(' docs:', b.docs.map(d=>`${d.docNo}`).join(' , ')); }
  // QĐ cũ còn chọn được ở Số văn bản căn cứ? field-options QĐ chi cục
};
