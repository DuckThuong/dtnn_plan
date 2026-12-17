// T-427 — Thẻ kiểm kê: tạo thẻ MỚI qua menu. Chốt an toàn ở tầng mạng: chỉ cho POST stock-card/create; PUT update phải đúng id vừa tạo.
const fs = require('fs');
module.exports = async ({ page, ctx, api, log }) => {
  const OUT = process.env.OUT; const TAG = process.env.TAG || 'tkk'; const LOC = process.env.LOC || 'VT.N_Lô';
  const myId = +process.env.EXPECT_ID; if (!myId) throw new Error('THIEU EXPECT_ID'); const net = []; const pdfs = [];
  await ctx.route('**/inventory/api/**', (r) => {
    const q = r.request(), u = q.url(), m = q.method();
    if (m === 'GET' || /\/(search|preview|signer-plan-preview)(\?|$)/.test(u)) return r.continue();
    if (m === 'POST' && /stock-card\/create$/.test(u) && false) return r.continue();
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
  const q = page.locator('#budgetRelCode'); const rows = page.locator('tbody tr:visible');
  const save = async () => { await page.locator('button[type=submit]').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(5000); };
  const chain = async () => JSON.stringify((await page.locator('dtnn-approval-chain-panel').innerText().catch(() => '')).replace(/\s+/g, ' '));
  const list = JSON.parse(net.filter(x => /stock-card\/search/.test(x.url)).pop().body).data.content; const pos = list.findIndex(x => +x.stockCardId === myId);
  log('> VI TRI DONG', pos, JSON.stringify((await rows.allInnerTexts()).slice(0, 4).map(s => s.replace(/\s+/g, ' ').slice(0, 200))));
  if (pos < 0) throw new Error('khong thay the cua minh');
  log('> NUT DONG', JSON.stringify(await rows.nth(pos).locator('button').evaluateAll(b => b.map(x => x.getAttribute('aria-label') || x.innerText))));
  await rows.nth(pos).getByRole('button', { name: /^Xem/ }).first().click(); await page.waitForTimeout(5000);
  log('> XEM: so input ghi chu', await notes.count(), 'QHNS disabled', await q.isDisabled(), 'CHAIN', await chain());
  const edit = page.getByRole('button', { name: 'Chỉnh sửa' }).first(); await edit.click(); await page.waitForTimeout(6000);
  log('> MO SUA: QHNS', await q.inputValue(), 'GHI CHU', await lens(), 'THUC TE', await qtys.first().inputValue());
  const opt = page.locator('.stock-card-detail__price-list [role=option]');
  await opt.nth(0).click(); await page.waitForTimeout(3000); log('> BO DON GIA: so dong', await notes.count());
  await opt.nth(0).click(); await page.waitForTimeout(4000); log('> CHON LAI DON GIA: ghi chu', await lens());
  await q.fill('QHNS-TKK-20-KY-TU-01');
  const unit = 'Dien giai E2E T-427 kiem tra so trang theo PDF thuc te. '; const mx = +(await page.locator('#description').getAttribute('maxlength')) || 1000; let d = ''; while (d.length < mx) d += unit; d = d.slice(0, mx).trim();
  await page.locator('#description').fill(process.env.LONG === '1' ? d : 'T-427 E2E'); log('> DIEN GIAI', (await page.locator('#description').inputValue()).length);
  await save(); log('> TOAST', JSON.stringify(await page.locator('.p-toast-message:visible').allTextContents()));
  const up = net.find(x => /stock-card\/update/.test(x.url)); if (!up) throw new Error('khong co update'); const ub = JSON.parse(up.body).data || JSON.parse(up.body);
  log('> UPDATE', up.status, JSON.stringify({ id: ub.stockCardId, cardNo: ub.cardNo, qhns: ub.budgetRelCode, notes: (ub.lines || []).map(l => [l.unitPrice, (l.lineNote || '').length]), err: ub.detail }));
  const body = JSON.parse(up.req);
  let r = await api('PUT', '/inventory/api/stock-card/update', { ...body, budgetRelCode: 'A'.repeat(21) }); log('> API QHNS 21', r.status, JSON.stringify(r.body).slice(0, 250));
  r = await api('PUT', '/inventory/api/stock-card/update', { ...body, lines: body.lines.map((l, i) => i ? l : { ...l, lineNote: 'x'.repeat(501) }) }); log('> API GHI CHU 501', r.status, JSON.stringify(r.body).slice(0, 250));
  r = await api('GET', `/inventory/api/stock-card/${myId}`); const g = r.body.data; log('> GET SAU', JSON.stringify({ cardNo: g.cardNo, qhns: g.budgetRelCode, descLen: (g.description || '').length, notes: g.lines.map(l => [l.unitPrice, (l.lineNote || '').length]) }));
  await page.getByRole('button', { name: /Xem văn bản/ }).first().click(); for (let i = 0; i < 40 && !pdfs.length; i++) await page.waitForTimeout(1000);
  await page.waitForTimeout(1500); await page.screenshot({ path: `${OUT}/${TAG}-2-xem.png`, fullPage: true }); log('> PDFS', JSON.stringify(pdfs));
  await page.keyboard.press('Escape'); await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /Gửi trình/ }).first().click({ timeout: 8000 }).catch(e => log('> GUI TRINH', e.message.split('\n')[0])); await page.waitForTimeout(4000);
  log('> HOP THOAI GUI TRINH (khong gui)', JSON.stringify((await page.locator('.p-dialog:visible').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').slice(0, 900))));
  await page.screenshot({ path: `${OUT}/${TAG}-3-gui-trinh.png`, fullPage: true });
};