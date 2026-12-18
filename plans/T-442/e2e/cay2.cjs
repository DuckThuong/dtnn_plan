// T-442 vòng 1 (b): như cay.cjs nhưng đọc thêm Lượng / Kho / Đơn giá / Hàng (ô form + lưới). KHÔNG Lưu.
const fs = require('fs');
module.exports = async ({ page, log, BASE, api }) => {
  const out = __dirname + '/out'; fs.mkdirSync(out, { recursive: true });
  await page.setViewportSize({ width: 1900, height: 1500 });
  for (const c of (process.env.CASES || '').split(';').filter(Boolean)) {
    const [tag, id, goods, labels] = c.split('|');
    const r = await api('GET', `/config-engine/api/business-minutes/${id}/decision-tree`);
    const t = r.body && r.body.data;
    log('\n######', tag, 'gốc', id, 'TREE', r.status, t ? JSON.stringify((t.branches || []).map((b) => ({ key: b.branchKey, root: b.rootDecisionNo, current: b.currentDecisionNo, decisions: (b.decisions || []).map((d) => d.docNo) }))) : '');
    for (const label of labels.split(',')) {
      try {
        await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=QDNH&mode=view&goods=${goods}&method=NHAP_DCNB&treeRoot=${id}`);
        const add = page.locator(`button[aria-label="Thêm mới ${label}"],button[title="Thêm mới ${label}"]`);
        await add.first().waitFor({ timeout: 40000 }).catch(() => {});
        if (!(await add.count())) { log('KHÔNG CÓ ⊕', label); continue; }
        await add.first().click(); await page.waitForTimeout(16000);
        const vals = await page.evaluate(() => [...document.querySelectorAll('label')].filter((l) => l.offsetParent).map((l) => { const box = l.closest('[class*=field],[class*=col]') || l.parentElement; const i = box.querySelector('input,textarea,.p-select-label'); return [l.innerText.trim().replace(/\s+/g, ' '), i ? (i.value || i.textContent || '').trim() : null]; }));
        log('Ô', label, '|', new URL(page.url()).searchParams.get('docCode'), JSON.stringify(vals.filter((v) => /quyết định|QĐ|Điểm kho|Nhà kho|Ngăn|Lô|kho|Hàng|Chủng loại|Lượng|Số lượng|Đơn giá|Thành tiền|Đơn vị tính/i.test(v[0]))));
        const grids = await page.evaluate(() => [...document.querySelectorAll('table')].filter((tb) => tb.offsetParent).map((tb) => {
          const head = [...tb.querySelectorAll('thead th')].map((h) => h.innerText.trim().replace(/\s+/g, ' '));
          const rows = [...tb.querySelectorAll('tbody tr')].slice(0, 4).map((tr) => [...tr.querySelectorAll('td')].map((td) => { const i = td.querySelector('input,textarea,.p-select-label'); return ((i && (i.value || i.textContent)) || td.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60); }));
          return { head, rows };
        }).filter((g) => g.head.length));
        for (const g of grids) log('LƯỚI', label, JSON.stringify(g));
        const toast = await page.evaluate(() => [...document.querySelectorAll('.p-toast-message,[role=alert]')].map((e) => e.innerText.trim().replace(/\s+/g, ' ')).join(' / '));
        if (toast) log('THÔNG BÁO', toast.slice(0, 300));
        await page.screenshot({ path: `${out}/v1-${tag}-${label.replace(/\s+/g, '_')}.png`, fullPage: true });
      } catch (e) { log('LỖI', label, e.message.split('\n')[0]); }
    }
  }
};
