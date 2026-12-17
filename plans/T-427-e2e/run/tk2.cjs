// T-427 vòng 2 — Thẻ kho trên THẺ TỰ TẠO (EXPECT_CARD, mặc định CT-THE-NK/0001/CC-KV3 = id 2930).
// CHỐT AN TOÀN: bắt buộc VNO + EXPECT_CARD; số thẻ trên form khác EXPECT_CARD ⇒ dừng TRƯỚC khi gõ/lưu (bài học sự cố thẻ 2921).
// Chặn mọi endpoint gửi duyệt/duyệt/từ chối/hủy/ký.
const fs = require('fs');
module.exports = async ({ page, ctx, api, log }) => {
  const OUT = process.env.OUT; const TAG = process.env.TAG || 'tk2';
  const VNO = process.env.VNO; const EXPECT = process.env.EXPECT_CARD;
  if (!VNO || !EXPECT) throw new Error('THIEU VNO/EXPECT_CARD — dung');
  await ctx.route(/\/(submit|approve|reject|cancel|send|sign|change-signer|delete)/i, (r) => { log('> SAFE-BLOCK', r.request().method(), r.request().url()); return r.abort(); });
  const net = []; const pdfs = [];
  page.on('response', async (r) => {
    const u = r.url(); if (!/inventory\/api\/bin-card/.test(u)) return;
    const q = r.request(); const ct = r.headers()['content-type'] || '';
    if (/pdf|octet/.test(ct)) { const b = await r.body(); const f = `${OUT}/${TAG}-${pdfs.length + 1}.pdf`; fs.writeFileSync(f, b); pdfs.push({ url: u.replace(/^.*\/api\//, ''), status: r.status(), bytes: b.length, file: f }); return; }
    let t = ''; try { t = await r.text(); } catch {}
    net.push({ m: q.method(), url: u.replace(/^.*\/api\//, ''), status: r.status(), req: (q.postData() || ''), body: t.slice(0, 1500) });
  });
  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.getByText('Sổ kho/Thẻ kho', { exact: true }).first().click(); await page.waitForTimeout(5000);
  if (process.env.TAB) { await page.getByRole('button', { name: process.env.TAB }).first().click(); await page.waitForTimeout(3000); }
  await page.getByPlaceholder('Tìm kiếm tên hàng, số phiếu').fill(VNO); await page.keyboard.press('Enter'); await page.waitForTimeout(4000);
  log('> HEAD', JSON.stringify(await page.locator('thead th:visible').allTextContents()));
  const rows = page.locator('tbody tr:visible');
  log('> ALLROWS', JSON.stringify((await rows.allInnerTexts()).map(s => s.replace(/\s+/g, ' ').slice(0, 250))));
  const row = rows.filter({ hasText: VNO }).first();
  log('> ROWS', await rows.count(), 'MATCH', await rows.filter({ hasText: VNO }).count());
  for (const n of net.filter(n => /search/.test(n.url))) log('> SEARCH', n.status, n.req.slice(0, 400), '=>', n.body.slice(0, 300));
  if (!(await row.count())) throw new Error('khong thay dong ' + VNO);
  log('> ROW-TEXT', (await row.innerText()).replace(/\s+/g, ' ').slice(0, 300));
  await row.getByRole('button', { name: 'Cập nhật' }).click(); await page.waitForTimeout(5000);
  const cardNo = await page.locator('#cardNo').inputValue();
  log('> URL', page.url(), 'CARDNO', cardNo);
  if (cardNo !== EXPECT) throw new Error(`CARDNO ${cardNo} != ${EXPECT} — dung, khong luu`);
  const q = page.locator('#budgetRelCode');
  log('> QHNS-ATTR maxlength', await q.getAttribute('maxlength'), 'TRUOC', JSON.stringify(await q.inputValue()));
  const s21 = 'QHNS-T427-ABCDEFGHIJK';
  await q.fill(''); await q.pressSequentially(s21);
  const v21 = await q.inputValue(); log('> GO-21', s21.length, '=> O', JSON.stringify(v21), v21.length);
  const s20 = process.env.QHNS || 'QHNS-T427-V2-ABCDEF';
  await q.fill(s20); log('> GO-20', JSON.stringify(await q.inputValue()), (await q.inputValue()).length);
  if (process.env.DESC_LEN) {
    const unit = 'Dien giai E2E T-427 kiem tra so to theo so trang PDF thuc te. ';
    let d = ''; while (d.length < +process.env.DESC_LEN) d += unit; d = d.slice(0, +process.env.DESC_LEN);
    await page.locator('#description').fill(d); log('> DESC-LEN', d.length);
  }
  await page.screenshot({ path: `${OUT}/${TAG}-1-form.png`, fullPage: true });
  await page.locator('button[type=submit]').filter({ hasText: /^\s*Lưu\s*$/ }).first().click();
  await page.waitForTimeout(4000);
  log('> TOAST', JSON.stringify(await page.locator('.p-toast-message:visible').allTextContents()));
  await page.screenshot({ path: `${OUT}/${TAG}-2-sau-luu.png`, fullPage: true });
  const upd = net.find(n => /bin-card\/update/.test(n.url));
  if (upd) {
    const rq = JSON.parse(upd.req); log('> UPDATE', upd.m, upd.url, upd.status, 'REQ id=', rq.stockCardId, 'budgetRelCode=', JSON.stringify(rq.budgetRelCode), 'descLen=', (rq.description || '').length);
    if (+rq.stockCardId !== +process.env.EXPECT_ID) log('!! CANH BAO id khac EXPECT_ID', rq.stockCardId);
    const body = { ...rq, budgetRelCode: s21 };
    const r = await api(upd.m, '/inventory/api/bin-card/update', body);
    log('> REPLAY-21', r.status, JSON.stringify(r.body).slice(0, 300));
  } else log('> KHONG CO REQUEST UPDATE');
  await page.waitForTimeout(1500);
  const pv = page.getByRole('button', { name: /Xem văn bản/ }).first();
  if (await pv.count()) { await pv.click(); for (let i = 0; i < 40 && !pdfs.length; i++) await page.waitForTimeout(1000); await page.waitForTimeout(1500); await page.screenshot({ path: `${OUT}/${TAG}-3-xem-van-ban.png`, fullPage: true }); }
  log('> PDFS', JSON.stringify(pdfs));
  log('> NET', JSON.stringify(net.filter(n => !/update/.test(n.url) && n.m !== 'GET').slice(-4).map(n => ({ ...n, body: n.body.slice(0, 200) }))));
};
