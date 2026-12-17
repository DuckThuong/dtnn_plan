// E2E T-333 (chá»‰ Äá»ŒC): inventory local :8103 + DB DEV. KhÃ´ng ghi token ra tá»‡p.
const fs = require('fs'); const path = require('path');
const OUT = __dirname;
module.exports = async ({ ctx, log }) => {
  const L = 'http://localhost:8103/api'; const auth = global.__auth;
  const call = async (m, p, b) => { let r; for (let i = 0; i < 3; i++) { try { r = await ctx.request.fetch(L + p, { method: m, headers: { authorization: auth, 'content-type': 'application/json' }, data: b, timeout: 180000 }); break; } catch (e) { log('retry', p, String(e.message).split('\n')[0]); } } if (!r) return { s: 0, j: null, buf: Buffer.alloc(0) }; const buf = await r.body(); let j = null; try { j = JSON.parse(buf.toString('utf8')); } catch {} return { s: r.status(), j, buf }; };
  const pdf = async (name, p, dto) => { const r = await call('POST', p, dto); fs.writeFileSync(path.join(OUT, name + '.pdf'), r.buf); log('PDF', name, r.s, r.buf.length); };
  // --- Tháº» kho: dá»¯ liá»‡u chi tiáº¿t + báº£n in (preview theo dá»¯ liá»‡u tháº» tháº­t)
  for (const [tag, id, mut] of [['TK-2921-CC3-co-HD', 2921], ['TK-2927-CC1-thieu-HD', 2927], ['TK-760-CC1-co-HD-co-KK', 760],
       ['TK-2921-gia-lap-thieu-ChiCuc-thieu-HD', 2921, (d) => { d.branchName = null; d.contractNo = null; d.contractDate = null; }]]) {
    const r = await call('GET', '/bin-card/' + id); const d = r.j.data;
    log('CARD', tag, 'GET', r.s, JSON.stringify({ cardNo: d.cardNo, branchName: d.branchName, siteName: d.siteName, contractNo: d.contractNo, contractDate: d.contractDate, closingCountQty: d.closingCountQty, lines: (d.lines || []).map(l => ({ goodsId: l.goodsId, price: l.unitPrice, qty: l.qty })) }));
    if (mut) mut(d);
    await pdf(tag, '/bin-card/preview', d);
  }
  // --- In sá»•
  for (const [tag, wh, price] of [['SO-wh1402-10000', 1402, 10000], ['SO-wh16-10000', 16, 10000], ['SO-wh16-25000', 16, 25000], ['SO-wh90055-12000', 92273, 12000], ['SO-wh311-10000', 311, 10000]]) {
    const q = `/bin-card/book?warehouseId=${wh}&unitPrice=${price}&fromDate=2026-01-01&toDate=2026-12-31`;
    const r = await call('GET', q); const b = (r.j && r.j.data) || {};
    log('BOOK', tag, r.s, JSON.stringify({ branchName: b.branchName, siteName: b.siteName, contractText: b.contractText, closingCountQty: b.closingCountQty, rows: (b.rows || []).length, goods: b.goodsName }));
  }
  // --- Tháº» kiá»ƒm kÃª
  for (const [tag, id, mut] of [['KK-2919', 2919], ['KK-2911', 2911], ['KK-2919-gia-lap-thieu-ChiCuc', 2919, (d) => { d.branchName = null; }]]) {
    const r = await call('GET', '/stock-card/' + id); const d = (r.j && r.j.data) || {};
    log('KKCARD', tag, 'GET', r.s, JSON.stringify({ cardNo: d.cardNo, branchName: d.branchName, siteName: d.siteName, approval: d.approvalStatus }));
    if (mut) mut(d);
    await pdf(tag, '/stock-card/preview', d);
  }
};


