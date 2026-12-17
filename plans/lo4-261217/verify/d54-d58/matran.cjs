// D58 ma trận: TREES=id|goods|method;...  Mỗi cây: branches từ decision-tree + node/⊕/nhãn DOM. WRITE38255=1: gọi thử lệnh ghi không đủ quyền trên QĐ tự tạo 38255.
module.exports = async ({ page, log, BASE, api }) => {
  const out = __dirname + '/out', who = process.env.WHO;
  await page.waitForTimeout(3000);
  for (const c of process.env.TREES.split(';')) {
    const [id, goods, method] = c.split('|');
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/decision-tree`); const t = r.body && r.body.data;
    log(`\n### ${who} cây ${id} HTTP ${r.status}`, t ? '' : JSON.stringify(r.body).slice(0, 300));
    for (const b of (t && t.branches) || []) log('  RESP branch', b.branchUnitId, b.branchName, 'started=' + b.started, 'viewOnly=' + b.viewOnly, 'ended=' + b.ended);
    await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=QDNH&mode=view&goods=${goods}&method=${method}&treeRoot=${id}`);
    await page.locator('.wf-tree-row').first().waitFor({ timeout: 60000 }).catch(() => log('  DOM không có cây')); await page.waitForTimeout(5000);
    for (let k = 0; k < 8; k++) { const col = page.locator('.wf-tree-row[aria-expanded=false] .wf-tree-circle').first(); if (!(await col.count())) break; await col.click().catch(() => null); await page.waitForTimeout(700); }
    const rows = await page.locator('.wf-tree-row').evaluateAll((a) => a.map((e) => { const add = e.querySelector('.wf-tree-addicon'); const lock = e.querySelector('.wf-tree-addicon-locked'); return (e.querySelector('.wf-tree-label-text')?.textContent || '').trim().replace(/\s+/g, ' ') + ' ' + (e.querySelector('.wf-tree-code')?.textContent || '') + (add ? '  [⊕ ' + add.getAttribute('title') + ']' : '') + (lock ? '  [khoá: ' + lock.getAttribute('aria-label') + ']' : '') + (e.getAttribute('role') ? '' : '  {không bấm được}'); }));
    log('  DOM ⊕ =', rows.filter((x) => x.includes('[⊕')).length, '/', rows.length, 'node'); rows.forEach((x) => log('   -', x));
    await page.screenshot({ path: `${out}/d58-${who}-${id}.png`, fullPage: true });
  }
  if (process.env.WRITE38255 === '1') for (const b of [6, 90055]) for (const a of ['start-execution', 'finish-execution']) {
    const r = await api('POST', `/config-engine/api/business-minutes/38255/${a}`, { branchUnitId: b, reason: 'T-433' });
    log(`  POST 38255/${a} branch ${b} ⇒ ${r.status}`, JSON.stringify(r.body && (r.body.detail || r.body.message)).slice(0, 260));
  }
};
