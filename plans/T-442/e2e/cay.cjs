// T-442 D56/D53: mở cây -> bấm ⊕ từng loại chứng từ -> đọc ô Số QĐ / Ngày ký tự điền. KHÔNG Lưu (harness chặn request ghi).
// CASES=tag|rootId|goods|nhãn node,nhãn node;...   API=id,id chỉ đọc decision-tree.
const fs = require('fs');
module.exports = async ({ page, log, BASE, api }) => {
  const out = __dirname + '/out'; fs.mkdirSync(out, { recursive: true });
  await page.setViewportSize({ width: 1700, height: 1400 });
  const treeOf = async (id) => {
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/decision-tree`);
    const t = r.body && r.body.data;
    log('TREE', id, r.status, t ? JSON.stringify((t.branches || []).map((b) => ({ key: b.branchKey, unit: b.branchName, root: b.rootDecisionNo, current: b.currentDecisionNo, started: b.started, ended: b.ended, viewOnly: b.viewOnly, decisions: (b.decisions || []).map((d) => d.docNo), sup: (b.supplementaryDecisions || []).map((d) => d.docNo), docs: (b.docs || b.documents || []).length }))) : JSON.stringify(r.body).slice(0, 300));
  };
  for (const id of (process.env.API || '').split(',').filter(Boolean)) await treeOf(id);
  for (const c of (process.env.CASES || '').split(';').filter(Boolean)) {
    const [tag, id, goods, labels] = c.split('|');
    log('\n######', tag, 'gốc', id); await treeOf(id);
    for (const label of labels.split(',')) {
      try {
        await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=QDNH&mode=view&goods=${goods}&method=NHAP_DCNB&treeRoot=${id}`);
        const add = page.locator(`button[aria-label="Thêm mới ${label}"],button[title="Thêm mới ${label}"]`);
        await add.first().waitFor({ timeout: 40000 }).catch(() => {});
        if (!(await add.count())) {
          const btn = await page.evaluate(() => [...document.querySelectorAll('button')].map((e) => e.getAttribute('aria-label') || e.title || '').filter((x) => /^Thêm mới/.test(x)));
          log('KHÔNG CÓ ⊕', label, '| đang có:', JSON.stringify(btn)); await page.screenshot({ path: `${out}/${tag}-khong-nut.png` }); continue;
        }
        await add.first().click(); await page.waitForTimeout(14000);
        const vals = await page.evaluate(() => [...document.querySelectorAll('label')].filter((l) => l.offsetParent).map((l) => { const box = l.closest('[class*=field],[class*=col]') || l.parentElement; const i = box.querySelector('input,textarea,.p-select-label'); return [l.innerText.trim().replace(/\s+/g, ' '), i ? (i.value || i.textContent || '').trim() : null]; }));
        const toast = await page.evaluate(() => [...document.querySelectorAll('.p-toast-message,[role=alert]')].map((e) => e.innerText.trim().replace(/\s+/g, ' ')).join(' / '));
        log('Ô', label, '|', new URL(page.url()).searchParams.get('docCode'), JSON.stringify(vals.filter((v) => /quyết định|QĐ|Năm kế|Điểm kho|Nhà kho/i.test(v[0]))), toast ? 'THÔNG BÁO ' + toast.slice(0, 300) : '');
        await page.screenshot({ path: `${out}/${tag}-${label.replace(/\s+/g, '_')}.png` });
      } catch (e) { log('LỖI', label, e.message.split('\n')[0]); }
    }
  }
};
