// #27 KK-103 E2E chỉ đọc. TREE=qd,qd (cây: khoá ⊕ BC/BB của nhánh, lý do, câu BE, điều kiện rẽ); DETAIL=id,id (cờ khoá Hủy BB);
// UI=qd|method|goods (mở cây, đọc title của ⊕ bị khoá). In 1 dòng / phép kiểm.
const CE = '/config-engine/api';
module.exports = async ({ page, api, log, BASE }) => {
  const be = process.env.CE_LOCAL ? 'LOCAL' : 'DEV-CU'; const tag = process.env.TAG || '?'; const out = process.env.OUT;
  const msg = (r) => String((r.body && (r.body.detail || r.body.message)) || '').slice(0, 140);
  for (const qd of (process.env.TREE || '').split(',').filter(Boolean)) {
    const t = await api('GET', `${CE}/business-minutes/${qd}/decision-tree`);
    const dt = t.body?.data; if (t.status !== 200 || !dt) { log(`TREE|${be}|${tag}|${qd}|status=${t.status}|${msg(t)}`); continue; }
    const branches = [...(dt.branches || []), ...(dt.peerRoots || []).flatMap((p) => p.branches || [])];
    for (const b of branches) {
      const kk = (b.docs || []).filter((d) => /^(BBKK|BCKK_)/.test(d.docTypeCode));
      if (!kk.length && !(b.lockedDocTypes || []).some((c) => /^(BBKK|BCKK_)/.test(c))) continue;
      const ctx = b.conditionContext || {};
      log(`TREE|${be}|${tag}|${qd}|branch=${b.branchKey}|docs=${kk.map((d) => `${d.docHeaderId}:${d.docTypeCode}:${d.approvalStatus}${d.cancelLocked ? ':khoaHuy' : ''}`).join(',')}`
        + `|locked=${JSON.stringify(b.lockedReasons || {})}|texts=${JSON.stringify(b.lockedReasonTexts || {})}`
        + `|HAS_DIFF=${ctx.STOCKTAKE_HAS_DIFFERENCE ?? '-'}|SH=${(b.stocktakeStorehouses || []).map((s) => `${s.storehouseName}:${s.minutesApproved ? 'duyetDu' : 'chua'}`).join(',')}`);
    }
  }
  for (const id of (process.env.DETAIL || '').split(',').filter(Boolean)) {
    const d = await api('GET', `${CE}/business-minutes/${id}`);
    const x = d.body?.data || {};
    log(`DETAIL|${be}|${tag}|${id}|status=${d.status}|${x.docNo}|${x.approvalStatus}|cancelLocked=${x.cancelLocked}${d.status === 200 ? '' : '|' + msg(d)}`);
  }
  if (!process.env.UI) return;
  const [qd, method, goods] = process.env.UI.split('|');
  try {
    await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${qd}?docCode=QDNH&mode=view&goods=${goods}&method=${method}`);
    await page.locator('.wf-tree-row').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(5000);
    for (let i = 0; i < 80; i++) { const c = page.locator('.wf-tree-row[aria-expanded="false"] .wf-tree-circle'); if (!(await c.count())) break; await c.first().click(); await page.waitForTimeout(250); }
    const rows = await page.evaluate(() => [...document.querySelectorAll('.wf-tree-row')].map((r) => ({
      label: (r.querySelector('.wf-tree-label-text')?.textContent || '').replace(/\s+/g, ' ').trim(),
      plus: !!r.querySelector('cmm-button, .wf-tree-addicon:not(.wf-tree-addicon-locked)'),
      locked: r.querySelector('.wf-tree-addicon-locked title')?.textContent?.trim() || '', cls: r.className.replace(/\s+/g, ' '), add: [...r.querySelectorAll('cmm-button')].map((b) => (b.getAttribute('aria-label') || b.getAttribute('ng-reflect-label') || b.textContent || '').trim().slice(0, 40) + '#' + (b.querySelector('button')?.disabled ? 'dis' : 'en')).join('/'),
    })));
    rows.filter((r) => /kiểm kê|^BC|Báo cáo/i.test(r.label) || r.locked).forEach((r) => log(`UITREE|${be}|${tag}|${qd}|${r.label}|locked=${r.locked || '-'}|add=${r.add}|cls=${r.cls}`));
    await page.screenshot({ path: `${out}/${be}-${tag}-cay-${qd}.png`, fullPage: true });
  } catch (e) { log(`UITREE|${be}|${tag}|ERR ${e.message.split('\n')[0]}`); }
};
