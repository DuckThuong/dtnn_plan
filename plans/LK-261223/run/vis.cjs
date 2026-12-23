// V99/V100 — danh sách Thẻ kiểm kê + Sổ kho/Thẻ kho của người đăng nhập (UI qua menu, BE local). CHỈ ĐỌC.
// WATCH = id thẻ cần dò (phẩy). In: thẻ nào trong WATCH có trên danh sách UI (trang đầu) và trong toàn bộ kết quả search cùng điều kiện.
module.exports = async ({ page, log, api }) => {
  const OUT = process.env.OUT; const WHO = process.env.WHO || 'u';
  const WATCH = (process.env.WATCH || '').split(',').filter(Boolean).map(Number);
  const reqs = [];
  page.on('request', (r) => { if (/(stock-card|bin-card)\/search/.test(r.url())) reqs.push({ url: r.url().replace(/^.*\/inventory\/api\//, '/inventory/api/'), body: r.postData() }); });
  const resps = [];
  page.on('response', async (r) => { if (/(stock-card|bin-card)\/search/.test(r.url())) { try { resps.push({ url: r.url(), status: r.status(), body: await r.text() }); } catch {} } });
  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  for (const [menu, kind] of [['Thẻ kiểm kê', 'stock-card'], ['Sổ kho/Thẻ kho', 'bin-card']]) {
    for (const goods of ['Muối trắng', 'Lương thực và thực phẩm thiết yếu']) {
      await page.getByText(menu, { exact: true }).first().click(); await page.waitForTimeout(4000);
      const gb = page.getByRole('button', { name: goods, exact: true }).first(); if (await gb.count()) { await gb.click(); await page.waitForTimeout(3500); }
      const last = [...reqs].reverse().find((x) => x.url.includes(kind + '/search'));
      const lastResp = [...resps].reverse().find((x) => x.url.includes(kind + '/search'));
      let uiIds = []; try { uiIds = JSON.parse(lastResp.body).data.content.map((c) => c.stockCardId); } catch {}
      if (!last) { log('> NO-REQ', menu, goods); continue; }
      const body = JSON.parse(last.body || '{}');
      const all = []; let total = null;
      for (let p = 1; p <= 10; p++) {
        const b = { ...body, pagination: { ...(body.pagination || {}), page: p, size: 100 } };
        const r = await api('POST', last.url.split('?')[0], b); const d = r.body && r.body.data; if (!d) { log('> API-ERR', r.status, JSON.stringify(r.body).slice(0, 200)); break; }
        total = d.totalElements; all.push(...d.content.map((c) => ({ id: c.stockCardId, no: c.cardNo, st: c.approvalStatus, by: c.createdBy })));
        if (all.length >= total || !d.content.length) break;
      }
      const byStatus = {}; all.forEach((c) => { byStatus[c.st] = (byStatus[c.st] || 0) + 1; });
      log('> LIST', WHO, menu, '|', goods, '| filter', JSON.stringify(body.filter || body).slice(0, 200), '| total', total, JSON.stringify(byStatus));
      for (const id of WATCH) { const f = all.find((c) => +c.id === id); log('> WATCH', WHO, menu, '|', goods, id, f ? `CO (${f.no}, ${f.st}, tao: ${f.by})` : 'KHONG', '| trang-1-UI:', uiIds.map(Number).includes(id) ? 'co' : 'khong'); }
      const pend = all.filter((c) => c.st === 'ChoDuyet'); log('> PENDING-IDS', WHO, menu, '|', goods, JSON.stringify(pend.map((c) => c.id)));
      await page.screenshot({ path: `${OUT}/vis-${WHO}-${kind}-${goods === 'Muối trắng' ? 'muoi' : 'lt'}.png`, fullPage: false });
    }
  }
};
