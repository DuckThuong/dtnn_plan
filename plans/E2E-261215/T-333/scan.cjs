module.exports = async ({ ctx, log, page, api }) => {
  const L = 'http://localhost:8103/api';
  const auth = global.__auth;
  const call = async (m, p, b) => { const r = await ctx.request.fetch(L + p, { method: m, headers: { authorization: auth, 'content-type': 'application/json' }, data: b }); const buf = await r.body(); let j = null; try { j = JSON.parse(buf.toString('utf8')); } catch {} return { s: r.status(), j, buf }; };
  const ids = (process.env.IDS || '').split(',').filter(Boolean);
  if (!ids.length) {
    const s = await call('POST', '/bin-card/search', { filter: { approvalStatus: 'DaDuyet' }, pagination: { page: 1, size: 100 } });
    const rows = (s.j && s.j.data && s.j.data.content) || [];
    log('search', s.s, JSON.stringify(s.j).slice(0,300), rows.length);
    for (const c of rows) log(c.stockCardId || c.id, c.cardNo, c.warehouseId, c.branchName, '|', c.siteName, '|', c.contractNo, c.contractDate, '| closing', c.closingCountQty);
  } else for (const id of ids) {
    const r = await call('GET', '/bin-card/' + id); const c = (r.j && r.j.data) || {};
    log(id, r.s, c.cardNo, c.branchName, '|', c.siteName, '|', c.contractNo, c.contractDate, 'closing', c.closingCountQty, 'budget', c.budgetRelCode);
  }
};


