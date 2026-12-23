// VIS-1812 E2E LOCAL chỉ đọc: nhìn thấy chứng từ nhập theo trạng thái. TAG=<tên tài khoản> OUT=<thư mục ảnh>.
// API đi BE local (CE_LOCAL), harness chặn ghi. In 1 dòng / phép kiểm.
const fs = require('fs');
const DOCS = [
  [36093, 'LNK', 'DuThao'], [35579, 'LNK', 'DuThao'], [38385, 'PNK', 'DuThao'], [38463, 'PNK', 'DuThao'], [36126, 'LNK', 'DaDuyet'],
  [38298, 'BKCH', 'ChoDuyet'], [38249, 'BKCH', 'ChoDuyet'], [38199, 'BKCH', 'DaDuyet'], [37885, 'PNK', 'DaDuyet'],
  [38035, 'BCKQ', 'ChoDuyet'], [38007, 'BBKK', 'DaDuyet'], [38438, 'LNK', 'DaHuy'],
  [12839, 'LNK', 'ChoDuyet'], [12835, 'LNK', 'ChoDuyet'], [12837, 'LNK', 'DaDuyet'], [12494, 'LNK', 'DaDuyet'],
  // KV2 (đối chứng Quản trị kho Chi cục không phải người lập)
  [37255, 'BKCH', 'ChoDuyet'], [37125, 'BKCH', 'ChoDuyet'], [37139, 'BCKQ', 'ChoDuyet'], [37985, 'BCKQ', 'DuThao'],
  [37200, 'LNK', 'DaDuyet'], [37013, 'BKCH', 'DaDuyet'],
];
const TREES = [[35571, 'NHAP_DTHAU'], [37875, 'NHAP_KHAC'], [38434, 'NHAP_DTHAU'], [38006, 'NHAP_CLKK_DK'], [12486, null], [37142, null], [30810, null]];
const QLVB = [['31/QĐ-CC-KV3', 38384], ['39/QĐ-CC-KV3', 38456], ['40/QĐ-CC-KV3', 38458], ['38/QĐ-CC-KV3', 38440], ['35/QĐ-CC-KV3', 38435]];
const UI_TREES = (process.env.UI_TREES || '35571|NHAP_DTHAU|LT;37875|NHAP_KHAC|LT').split(';').filter(Boolean);
const UI_DETAIL = (process.env.UI_DETAIL || '36093|LNK;38298|BKCH').split(';').filter(Boolean);

module.exports = async ({ page, api, log, BASE }) => {
  const tag = process.env.TAG; const out = process.env.OUT; fs.mkdirSync(out, { recursive: true });
  const msg = (r) => (r.body && (r.body.message || r.body.error)) || '';
  // 1) Danh sách / Tra cứu (cùng API search): theo loại + id
  for (const [id, type, st] of DOCS) {
    const r = await api('POST', '/config-engine/api/business-minutes/search', { filter: { direction: 'IMPORT', docTypeCode: type, docHeaderIds: [id] }, pagination: { page: 1, size: 5 } });
    const rows = r.body?.data?.content ?? r.body?.content ?? [];
    const all = await api('POST', '/config-engine/api/business-minutes/search', { filter: { direction: 'IMPORT', docHeaderIds: [id] }, pagination: { page: 1, size: 5 } });
    const rowsAll = all.body?.data?.content ?? all.body?.content ?? [];
    const d = await api('GET', `/config-engine/api/business-minutes/${id}`);
    log(`LIST|${tag}|${id}|${type}|${st}|search=${r.status}:${rows.some((x) => x.docHeaderId === id) ? 'THAY' : 'KHONG'}|searchNoType=${all.status}:${rowsAll.some((x) => x.docHeaderId === id) ? 'THAY' : 'KHONG'}|detail=${d.status}${d.status === 200 ? '' : ':' + String(msg(d)).slice(0, 80)}`);
  }
  // 2) Cây (API)
  for (const [qd] of TREES) {
    const t = await api('GET', `/config-engine/api/business-minutes/${qd}/decision-tree`);
    const dt = t.body?.data ?? t.body;
    if (t.status !== 200 || !dt) { log(`TREE|${tag}|${qd}|status=${t.status}|${String(msg(t)).slice(0, 100)}`); continue; }
    const groups = [{ label: 'root', branches: dt.branches || [] }, ...(dt.peerRoots || []).map((p) => ({ label: 'peer' + p.node?.docHeaderId, branches: p.branches || [] }))];
    for (const g of groups) for (const b of g.branches) {
      if (!/:(90055|90070)$/.test(String(b.branchKey || '')) && qd !== 12486) continue;
      if (qd === 12486 && !(b.docs || []).some((x) => [12839, 12835, 12837, 12494].includes(x.docHeaderId))) continue;
      const docs = (b.docs || []).map((x) => `${x.docHeaderId}:${x.docTypeCode}:${x.approvalStatus}`);
      const decs = (b.decisions || []).map((x) => `${x.docHeaderId}:${x.approvalStatus}`);
      log(`TREE|${tag}|${qd}|${g.label}|branch=${b.branchKey}|docs=${docs.join(',')}|decisions=${decs.join(',')}`);
    }
  }
  // 3) QLVB Căn cứ quản lý hàng
  for (const [no, id] of QLVB) {
    const s = await api('POST', '/config-engine/api/document-management/search', { filter: { keyword: no }, pagination: { page: 1, size: 20 } });
    const d = s.body?.data ?? s.body; const rows = (d && (d.content || d)) || [];
    const ids = (Array.isArray(rows) ? rows : []).map((x) => x.id ?? x.docHeaderId);
    const g = await api('GET', `/config-engine/api/document-management/${id}`);
    log(`QLVB|${tag}|${no}|${id}|search=${s.status}:${ids.includes(id) ? 'THAY' : 'KHONG'}(${ids.join(',')})|detail=${g.status}${g.status === 200 ? '' : ':' + String(msg(g)).slice(0, 80)}`);
  }
  if (process.env.NO_UI === '1') return;
  // 4) UI cây: mở rộng hết, đọc node
  for (const c of UI_TREES) {
    const [qd, method, goods] = c.split('|');
    const url = `${BASE}/document-dynamic/menu/NHAP_HANG_QT/${qd}?docCode=QDNH&mode=view&goods=${goods}&method=${method}`;
    try {
      await page.goto(url);
      await page.locator('.wf-tree-row').first().waitFor({ timeout: 120000 });
      await page.waitForTimeout(5000);
      for (let i = 0; i < 80; i++) {
        const coll = page.locator('.wf-tree-row[aria-expanded="false"] .wf-tree-circle');
        if (!(await coll.count())) break;
        await coll.first().click(); await page.waitForTimeout(250);
      }
      const rows = await page.evaluate(() => [...document.querySelectorAll('.wf-tree-row')].map((r) => {
        let d = 0; let p = r.parentElement; while (p) { if (p.classList && p.classList.contains('wf-tree-children')) d++; p = p.parentElement; }
        const t = (s) => (r.querySelector(s)?.textContent || '').replace(/\s+/g, ' ').trim();
        return { d, num: t('.wf-tree-circle'), label: t('.wf-tree-label-text'), code: t('.wf-tree-code'), badge: t('.wf-tree-badge') };
      }));
      rows.filter((r) => !/^\([A-Z_]+\)$/.test(r.code)).forEach((r, i) => log(`UITREE|${tag}|${qd}|${String(i).padStart(2)}|${'  '.repeat(r.d)}[${r.num}] ${r.label}|${r.code}|${r.badge}`));
      await page.screenshot({ path: `${out}/${tag}-cay-${qd}.png`, fullPage: true });
    } catch (e) { log(`UITREE|${tag}|${qd}|ERR ${e.message.split('\n')[0]}`); await page.screenshot({ path: `${out}/${tag}-cay-${qd}-err.png` }); }
  }
  // 5) UI chi tiết theo id
  for (const c of UI_DETAIL) {
    const [id, code] = c.split('|');
    const statuses = [];
    const h = (r) => { const u = r.url(); if (u.includes(`/business-minutes/${id}`) && !/decision-tree|render|preview/.test(u)) statuses.push(r.status() + ' ' + u.split('/api/')[1]); };
    page.on('response', h);
    try {
      await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=${code}&mode=view`);
      await page.waitForTimeout(9000);
      const toast = (await page.locator('.p-toast-message, .p-toast-detail, [role=alert]').allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim()).join(' | ');
      const docNo = (await page.locator('input').evaluateAll((els) => els.map((e) => e.value).filter((v) => /^(LNK|PNK|BKCH)\//.test(v)))).join(',');
      log(`UIDETAIL|${tag}|${id}|GET status=${JSON.stringify(statuses)}|toast=${toast.slice(0, 150)}|docNoOnPage=${docNo}`);
      await page.screenshot({ path: `${out}/${tag}-chitiet-${id}.png` });
    } catch (e) { log(`UIDETAIL|${tag}|${id}|ERR ${e.message.split('\n')[0]}`); }
    page.off('response', h);
  }
};
