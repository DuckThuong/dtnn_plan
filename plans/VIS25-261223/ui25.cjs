// #25 ② giao diện (chỉ đọc): cây QĐ (badge node Thông báo giao hàng) + tab tra cứu Thông báo giao hàng. TAG, OUT,
// TREE=qd|method|goods, LIST=goods|method, IDS=id,id (TBNH cần dò).
module.exports = async ({ page, log, BASE }) => {
  const tag = process.env.TAG; const out = process.env.OUT; const be = process.env.CE_LOCAL ? 'LOCAL' : 'DEV-CU';
  const ids = (process.env.IDS || '').split(',').filter(Boolean).map(Number);
  const [qd, method, goods] = (process.env.TREE || '').split('|');
  const treeIds = new Set();
  const th = async (r) => { if (!/decision-tree/.test(r.url())) return; try { const j = await r.json(); const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o.docTypeCode === 'TBNH' && o.docHeaderId) treeIds.add(o.docHeaderId); Object.values(o).forEach(walk); } }; walk(j); } catch { /* bỏ */ } };
  page.on('response', th);
  try {
    await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${qd}?docCode=QDNH&mode=view&goods=${goods}&method=${method}`);
    await page.locator('.wf-tree-row').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(5000);
    for (let i = 0; i < 80; i++) { const c = page.locator('.wf-tree-row[aria-expanded="false"] .wf-tree-circle'); if (!(await c.count())) break; await c.first().click(); await page.waitForTimeout(250); }
    const rows = await page.evaluate(() => [...document.querySelectorAll('.wf-tree-row')].map((r) => { const t = (s) => (r.querySelector(s)?.textContent || '').replace(/\s+/g, ' ').trim(); return { label: t('.wf-tree-label-text'), code: t('.wf-tree-code'), badge: t('.wf-tree-badge') }; }));
    rows.filter((r) => /thông báo/i.test(r.label) || /^TB/.test(r.code) || /^\(?sp_TBNH/.test(r.code)).forEach((r) => log(`UITREE|${be}|${tag}|${qd}|${r.label}|${r.code}|badge=${r.badge}`));
    log(`UITREE-API|${be}|${tag}|${qd}|TBNH trong response cây: ${[...treeIds].sort().join(',')}|${ids.map((i) => `${i}:${treeIds.has(i) ? 'THAY' : 'KHONG'}`).join(' ')}`);
    await page.screenshot({ path: `${out}/${be}-${tag}-cay-${qd}.png`, fullPage: true });
  } catch (e) { log(`UITREE|${be}|${tag}|ERR ${e.message.split('\n')[0]}`); await page.screenshot({ path: `${out}/${be}-${tag}-cay-err.png` }); }
  page.off('response', th);
  const [lg, lm] = (process.env.LIST || '').split('|'); const seen = [];
  const lh = async (r) => { if (!/business-minutes\/search/.test(r.url())) return; try { const j = await r.json(); const c = j.data?.content ?? []; seen.push({ total: j.data?.totalElements, ids: c.map((x) => x.docHeaderId), body: r.request().postData() }); } catch { /* bỏ */ } };
  page.on('response', lh);
  try {
    await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT?goods=${lg}&method=${lm}&tab=sp_TBNH`);
    await page.waitForTimeout(12000);
    const last = seen[seen.length - 1] || {};
    log(`UILIST|${be}|${tag}|tab=sp_TBNH|${lg}|${lm}|searches=${seen.length}|total=${last.total}|trang1=${(last.ids || []).join(',')}|${ids.map((i) => `${i}:${seen.some((s) => s.ids.includes(i)) ? 'THAY' : 'KHONG'}`).join(' ')}`);
    log(`UILIST-REQ|${be}|${tag}|${(last.body || '').slice(0, 300)}`);
    await page.screenshot({ path: `${out}/${be}-${tag}-tracuu-tbnh.png`, fullPage: true });
  } catch (e) { log(`UILIST|${be}|${tag}|ERR ${e.message.split('\n')[0]}`); }
  page.off('response', lh);
};
