// D53 (T-444): mở cây của QĐ gốc -> bấm ⊕ ở node Bảng kê cân hàng -> đọc ô Số QĐ / Ngày ký QĐ tự điền. KHÔNG Lưu (harness chặn mọi request ghi).
// CASES=tag|rootId|goods|docCodeNode;...   PROBE=1 chỉ in DOM cây.
const fs = require('fs');
module.exports = async ({ page, log, BASE, api }) => {
  const out = __dirname + '/out'; fs.mkdirSync(out, { recursive: true });
  await page.setViewportSize({ width: 1700, height: 1400 });
  const calls = [];
  page.on('response', async (r) => {
    const q = r.request(); if (!/field-options|business-minutes\/defaults|resolve/.test(r.url())) return;
    const body = q.postData() || ''; const s = decodeURIComponent(r.url()) + ' ' + body;
    if (!/DECISION_NO|DECISION_SIGN_DATE/.test(s)) return;
    let t = ''; try { t = (await r.body()).toString('utf8'); } catch { /* trang đã chuyển */ }
    calls.push({ url: r.url().replace(BASE, ''), st: r.status(), body, t });
  });
  for (const c of process.env.CASES.split(';').filter(Boolean)) {
    const [tag, id, goods, label = 'Bảng kê cân hàng'] = c.split('|');
    log('\n######', tag, 'gốc', id); calls.length = 0;
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/decision-tree`);
    const t = r.body && r.body.data;
    log('TREE', r.status, t ? JSON.stringify((t.branches || []).map((b) => ({ key: b.branchKey, unit: b.unitName || b.branchName || b.orgUnitName, viewOnly: b.viewOnly, decisions: (b.decisions || []).map((d) => [d.docNo, d.attrs && d.attrs.DECISION_KIND, 'leading=' + d.leading, 'opening=' + d.branchOpening]), sup: (b.supplementaryDecisions || []).map((d) => [d.docNo, d.attrs && d.attrs.DECISION_KIND]) }))) : JSON.stringify(r.body).slice(0, 400));
    await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=QDNH&mode=view&goods=${goods}&method=NHAP_DCNB&treeRoot=${id}`);
    await page.waitForTimeout(15000);
    const nodes = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],[role=treeitem]')].filter((e) => e.offsetParent).map((e, i) => [i, e.tagName, e.className.toString().slice(0, 50), e.getAttribute('title') || e.getAttribute('aria-label') || '', (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60)].join('~')));
    const tree = await page.evaluate(() => { const a = [...document.querySelectorAll('.wf-tree-row')]; return a.length ? a.map((e) => e.innerText.trim().replace(/\s+/g, ' ')).join(' | ').slice(0, 2500) : 'KHÔNG thấy cây'; });
    log('CÂY', tree); log('CÓ NODE BẢNG KÊ CÂN HÀNG:', /Bảng kê cân hàng/i.test(tree));
    await page.screenshot({ path: `${out}/${tag}-0-cay.png` });
    if (process.env.PROBE === '1') { log('NODES', JSON.stringify(nodes, null, 1)); continue; }
    const add = page.locator(`button[aria-label="Thêm mới ${label}"],button[title="Thêm mới ${label}"]`);
    const n = await add.count(); log('NÚT ⊕', label, n); if (!n) continue;
    await add.first().click(); await page.waitForTimeout(15000);
    log('URL', decodeURIComponent(page.url().replace(BASE, '')));
    const vals = await page.evaluate(() => [...document.querySelectorAll('label')].filter((l) => l.offsetParent).map((l) => { const box = l.closest('[class*=field],[class*=col]') || l.parentElement; const i = box.querySelector('input,textarea,.p-select-label'); return [l.innerText.trim().replace(/\s+/g, ' '), i ? (i.value || i.textContent || '').trim() : null, i ? !!(i.disabled || i.readOnly || i.closest('.p-disabled')) : null]; }));
    log('Ô', JSON.stringify(vals.filter((v) => /quyết định|QĐ|giao NV|Năm kế/i.test(v[0]))));
    for (const k of calls) log('CALL', k.st, k.url.slice(0, 200), k.body.slice(0, 1500), '=>', k.t.slice(0, 1500));
    await page.screenshot({ path: `${out}/${tag}-1-form.png` });
  }
};
