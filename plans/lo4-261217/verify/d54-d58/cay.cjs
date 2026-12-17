// D58: mở cây tiến trình của QĐ ID, ghi viewOnly (response) + các node và nút thao tác (DOM). Chỉ đọc.
module.exports = async ({ page, log, BASE, api }) => {
  const out = __dirname + '/out', id = process.env.ID, tag = process.env.TAG;
  const r = await api('GET', `/config-engine/api/business-minutes/${id}/decision-tree`);
  const t = r.body && r.body.data;
  log('TREE', r.status, t ? JSON.stringify((t.branches || []).map((b) => Object.fromEntries(Object.entries(b).filter(([k, v]) => typeof v !== 'object' && v !== null)))) : JSON.stringify(r.body).slice(0, 400));
  await page.waitForTimeout(3000);
  await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=QDNH&mode=view&goods=LT&method=NHAP_KHAC&treeRoot=${id}`);
  await page.waitForTimeout(15000);
  log('URL', page.url().replace(BASE, ''));
  const nodes = await page.evaluate(() => { const root = document.querySelector('dtnn-process-tree, [class*=process-tree], p-tree, .p-tree'); if (!root) return 'KHONG thay cay'; return [root.tagName, root.innerText.replace(/\n+/g, ' | ').slice(0, 1800), [...root.querySelectorAll('button,[role=button],[title],[aria-label]')].map((e) => [e.tagName, e.className.toString().slice(0, 60), e.getAttribute('title') || e.getAttribute('aria-label') || '', (e.innerText || '').trim().slice(0, 40), e.disabled ? 'disabled' : ''].join('~')).slice(0, 60)]; });
  log('DOM', JSON.stringify(nodes, null, 1));
  await page.screenshot({ path: `${out}/${tag}.png`, fullPage: true });
};
