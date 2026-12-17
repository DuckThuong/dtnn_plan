// T-448: đọc cây của bản tự tạo (chỉ đọc). ID=<id>, GOODS=LT|MUOI|VT
module.exports = async ({ page, api, log, BASE }) => {
  const id = process.env.ID; const goods = process.env.GOODS || 'LT';
  const r = await api('GET', `/config-engine/api/business-minutes/${id}/decision-tree`);
  const d = r.body && (r.body.data || r.body);
  log('API status', r.status, 'treeKey', d && d.treeKey, 'số nhánh', d && (d.branches || []).length);
  for (const b of (d && d.branches) || []) log('NHÁNH unit', b.branchUnitId, b.branchName, 'branchKey', b.branchKey, 'decisions', JSON.stringify((b.decisions || []).map((x) => ({ id: x.docHeaderId, no: x.docNo, bk: x.branchKey, open: x.branchOpening, ap: x.approvalStatus }))), 'readOnly', b.readOnly, 'viewOnly', b.viewOnly);
  await page.goto(BASE + `/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=QDNH&mode=view&goods=${goods}&method=NHAP_DCNB`, { waitUntil: 'domcontentloaded' });
  const tree = page.locator('cdtnn-process-tree').first(); await tree.waitFor({ timeout: 120000 }); await page.waitForTimeout(10000);
  log('CÂY DOM', (await tree.innerText()).replace(/\n+/g, ' | ').slice(0, 800));
  await page.screenshot({ path: __dirname + `/${process.env.SHOT || 'cay'}-${id}.png` });
};
