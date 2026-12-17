// T-427 — Thẻ kiểm kê: tạo thẻ MỚI qua menu. Chốt an toàn ở tầng mạng: chỉ cho POST stock-card/create; PUT update phải đúng id vừa tạo.
const fs = require('fs');
module.exports = async ({ page, ctx, api, log }) => {
  const OUT = process.env.OUT; const TAG = process.env.TAG || 'tkk'; const LOC = process.env.LOC || 'VT.N_Lô';
  let myId = null; const net = []; const pdfs = [];
  await ctx.route('**/inventory/api/**', (r) => {
    const q = r.request(), u = q.url(), m = q.method();
    if (m === 'GET' || /\/(search|preview|signer-plan-preview)(\?|$)/.test(u)) return r.continue();
    if (m === 'POST' && /stock-card\/create$/.test(u) && !myId) return r.continue();
    if (m === 'PUT' && /stock-card\/update$/.test(u) && myId && +JSON.parse(q.postData()).stockCardId === +myId) return r.continue();
    log('> SAFE-BLOCK', m, u); return r.abort();
  });
  page.on('response', async (r) => {
    const u = r.url(); if (!/inventory\/api\/stock-card/.test(u)) return;
    const q = r.request(); const ct = r.headers()['content-type'] || '';
    try {
      if (/pdf|octet/.test(ct)) { const b = await r.body(); const f = `${OUT}/${TAG}-${pdfs.length + 1}.pdf`; fs.writeFileSync(f, b); pdfs.push({ url: u.replace(/^.*\/api\//, ''), status: r.status(), bytes: b.length, file: f }); return; }
      net.push({ m: q.method(), url: u.replace(/^.*\/api\//, ''), status: r.status(), req: q.postData() || '', body: await r.text() });
    } catch {}
  });
  const menu = async () => {
    await page.getByText('Thẻ kiểm kê', { exact: true }).first().click(); await page.waitForTimeout(4000);
    await page.getByRole('button', { name: 'Muối trắng' }).first().click(); await page.waitForTimeout(3000);
  };
  const grid = async () => page.evaluate(() => [...document.querySelectorAll('tbody tr')].filter(r => r.offsetParent).map(r => [...r.querySelectorAll('td')].map(c => (c.querySelector('input') ? 'INPUT:' + c.querySelector('input').value : c.innerText).replace(/\s+/g, ' ').trim().slice(0, 60))));
  const notes = page.locator('tbody input[aria-label="Ghi chú"]'); const qtys = page.locator('tbody input[aria-label*="hực tế"]');
  const lens = async () => { const a = []; for (let i = 0; i < await notes.count(); i++) { const v = await notes.nth(i).inputValue(); a.push(`${v.length}:${v.slice(0, 22)}`); } return JSON.stringify(a); };

  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await menu();
  await page.getByRole('button', { name: /Thêm mới/ }).first().click(); await page.waitForTimeout(4000);
  const tree = page.locator('#locationId').locator('xpath=ancestor::*[contains(@class,"p-treeselect")][1]'); await tree.click(); await page.waitForTimeout(1200);
  const filt = page.locator('.p-treeselect-overlay input, .p-treeselect-panel input').first();
  if (await filt.count()) { await filt.fill(LOC); await page.waitForTimeout(1500); }
  const labs = page.locator('.p-tree-node-label, .p-treenode-label'); const all = await labs.allInnerTexts();
  const idx = all.findIndex(t => t.trim() === LOC || t.trim().endsWith('- ' + LOC)); log('> TREE', JSON.stringify(all), idx);
  await labs.nth(idx).click(); await page.waitForTimeout(5000);
  log('> LOC', (await tree.innerText()).trim());
  log('> PRICES', JSON.stringify(await page.locator('.stock-card-detail__price-list [role=option]').allInnerTexts()), 'GRID', JSON.stringify(await grid()));
  log('> CHAIN', JSON.stringify((await page.locator('dtnn-approval-chain-panel').innerText().catch(() => '')).replace(/\s+/g, ' ')));
  const q = page.locator('#budgetRelCode');
  await q.pressSequentially('QHNS-TKK-ABCDEFGHIJKL'); const v = await q.inputValue(); log('> QHNS go 21 => o con', v.length, v);
  const n = await notes.count(); log('> SO DONG', n);
  for (let i = 0; i < n; i++) { await qtys.nth(i).fill(String(4000 + i)); await qtys.nth(i).blur(); }
  const unit = 'Ghi chu E2E T-427 dong '; const mk = (i, L) => { let s = ''; while (s.length < L) s += `${unit}${i + 1} `; return s.slice(0, L); };
  if (n) { await notes.nth(0).fill(''); await page.evaluate(() => 0); await notes.nth(0).click(); await page.keyboard.insertText(mk(0, 501)); }
  for (let i = 1; i < n; i++) await notes.nth(i).fill(mk(i, 500));
  log('> GHI CHU (go 501 o dong 1)', await lens());
  if (n > 1) {
    const opt = page.locator('.stock-card-detail__price-list [role=option]');
    await opt.nth(0).click(); await page.waitForTimeout(3000); log('> BO 1 DON GIA: so dong', await notes.count(), await lens());
    await opt.nth(0).click(); await page.waitForTimeout(3000); log('> CHON LAI: so dong', await notes.count(), await lens());
  }
  await page.screenshot({ path: `${OUT}/${TAG}-1-form.png`, fullPage: true });
  await page.locator('button[type=submit]').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(5000);
  log('> TOAST', JSON.stringify(await page.locator('.p-toast-message:visible').allTextContents()));
  const c = net.find(x => /stock-card\/create/.test(x.url)); if (!c) throw new Error('khong co request create');
  const cb = JSON.parse(c.body); const d = cb.data || cb;
  log('> CREATE', c.status, JSON.stringify({ id: d.stockCardId, cardNo: d.cardNo, qhns: d.budgetRelCode, status: d.approvalStatus, notes: (d.lines || []).map(l => [l.unitPrice, (l.lineNote || '').length]), err: d.detail }));
  myId = d.stockCardId; if (!myId) throw new Error('tao that bai');

  // Mở lại qua danh sách, đúng dòng của thẻ mới
  await menu();
  const rows = page.locator('tbody tr:visible'); const txt = await rows.allInnerTexts(); log('> LIST', JSON.stringify(txt.slice(0, 5).map(s => s.replace(/\s+/g, ' ').slice(0, 260))));
  const s0 = net.filter(x => /stock-card\/search/.test(x.url)).pop(); const list = JSON.parse(s0.body).data.content; const pos = list.findIndex(x => +x.stockCardId === +myId); log('> VI TRI DONG', pos);
  log('> NUT DONG', JSON.stringify(await rows.nth(pos).locator('button').evaluateAll(b => b.map(x => x.getAttribute('aria-label') || x.innerText))));
  await rows.nth(pos).getByRole('button', { name: /Cập nhật|Chỉnh sửa/ }).first().click(); await page.waitForTimeout(6000);
  log('> MO SUA: QHNS', await q.inputValue(), 'GHI CHU', await lens());
  await notes.nth(0).fill('Ghi chu da sua T-427'); await q.fill('QHNS-TKK-20-KY-TU-01');
  await page.locator('button[type=submit]').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(5000);
  const up = net.find(x => /stock-card\/update/.test(x.url)); const ub = up && (JSON.parse(up.body).data || JSON.parse(up.body));
  log('> UPDATE', up && up.status, ub && JSON.stringify({ id: ub.stockCardId, cardNo: ub.cardNo, qhns: ub.budgetRelCode, notes: (ub.lines || []).map(l => [l.unitPrice, (l.lineNote || '').length, (l.lineNote || '').slice(0, 25)]) }));
  const body = JSON.parse(up.req);
  let r = await api('PUT', '/inventory/api/stock-card/update', { ...body, budgetRelCode: 'A'.repeat(21) }); log('> API QHNS 21', r.status, JSON.stringify(r.body).slice(0, 250));
  r = await api('PUT', '/inventory/api/stock-card/update', { ...body, lines: body.lines.map((l, i) => i ? l : { ...l, lineNote: 'x'.repeat(501) }) }); log('> API GHI CHU 501', r.status, JSON.stringify(r.body).slice(0, 250));
  r = await api('GET', `/inventory/api/stock-card/${myId}`); const g = r.body.data; log('> GET SAU', JSON.stringify({ cardNo: g.cardNo, qhns: g.budgetRelCode, notes: g.lines.map(l => [l.unitPrice, (l.lineNote || '').length]) }));
  await menu(); await rows.nth(pos).getByRole('button', { name: /^Xem/ }).first().click(); await page.waitForTimeout(5000);
  log('> XEM: so input ghi chu', await notes.count(), 'QHNS disabled', await q.isDisabled(), 'CHAIN', JSON.stringify((await page.locator('dtnn-approval-chain-panel').innerText().catch(() => '')).replace(/\s+/g, ' ')));
  await page.getByRole('button', { name: /Xem văn bản/ }).first().click(); for (let i = 0; i < 40 && !pdfs.length; i++) await page.waitForTimeout(1000);
  await page.waitForTimeout(1000); await page.screenshot({ path: `${OUT}/${TAG}-2-xem.png`, fullPage: true });
  log('> PDFS', JSON.stringify(pdfs));
};