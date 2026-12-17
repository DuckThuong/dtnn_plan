// Thẻ kho: mở thẻ Dự thảo qua menu → Cập nhật → QHNS (21 rồi 20 ký tự) + Diễn giải → Lưu → replay API 21 ký tự → Xem văn bản (PDF).
// GHI có kiểm soát: chặn mọi endpoint gửi duyệt/duyệt/từ chối/hủy.
const fs = require('fs');
module.exports = async ({ page, ctx, api, log }) => {
  const OUT = process.env.OUT; const TAG = process.env.TAG || 'tk';
  await ctx.route(/\/(submit|approve|reject|cancel|send|sign|change-signer)/i, (r) => { log('> SAFE-BLOCK', r.request().method(), r.request().url()); return r.abort(); });
  const net = []; const pdfs = [];
  page.on('response', async (r) => {
    const u = r.url(); if (!/inventory\/api\/bin-card/.test(u)) return;
    const q = r.request(); const ct = r.headers()['content-type'] || '';
    if (/pdf|octet/.test(ct)) { const b = await r.body(); const f = `${OUT}/${TAG}-${pdfs.length + 1}.pdf`; fs.writeFileSync(f, b); pdfs.push({ url: u.replace(/^.*\/api\//, ''), status: r.status(), bytes: b.length, file: f }); return; }
    if (q.method() !== 'GET' || /\/\d+$/.test(u)) { let t = ''; try { t = await r.text(); } catch {} net.push({ m: q.method(), url: u.replace(/^.*\/api\//, ''), status: r.status(), req: (q.postData() || ''), body: t.slice(0, 600) }); }
  });
  await page.waitForTimeout(4000);
  await page.getByText('Lưu kho', { exact: true }).first().click(); await page.waitForTimeout(1200);
  await page.getByText('Sổ kho/Thẻ kho', { exact: true }).first().click(); await page.waitForTimeout(5000);
  if (process.env.TAB) { await page.getByRole('button', { name: process.env.TAB }).first().click(); await page.waitForTimeout(3000); }
  const row = page.locator('tbody tr:visible').filter({ hasText: process.env.VNO }).first();
  log('> ROWS', await page.locator('tbody tr:visible').count(), 'MATCH', await row.count());
  await row.getByRole('button', { name: 'Cập nhật' }).click(); await page.waitForTimeout(5000);
  log('> URL', page.url());
  log('> CARDNO', await page.locator('#cardNo').inputValue());
  const q = page.locator('#budgetRelCode');
  log('> QHNS-ATTR maxlength', await q.getAttribute('maxlength'));
  const s21 = 'QHNS-T427-ABCDEFGHIJK'; // 21 ký tự
  await q.fill(''); await q.pressSequentially(s21);
  const v21 = await q.inputValue(); log('> GO-21', s21.length, '=> GIA-TRI-O', JSON.stringify(v21), v21.length);
  const s20 = process.env.QHNS || 'QHNS-T427-0123456789'; // 20 ký tự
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
  if (upd) { const rq = JSON.parse(upd.req); const rs = JSON.parse(upd.body.length < 600 ? upd.body : '{}'); log('> UPDATE', upd.m, upd.url, upd.status, 'REQ budgetRelCode=', JSON.stringify(rq.budgetRelCode), 'descLen=', (rq.description || '').length); }
  if (upd) {
    // Replay API với 21 ký tự (bỏ qua chặn maxlength của FE) — mong 400
    const body = JSON.parse(upd.req); body.budgetRelCode = s21;
    const r = await api(upd.m, '/inventory/api/bin-card/update', body);
    log('> REPLAY-21', r.status, JSON.stringify(r.body).slice(0, 400));
  }
  await page.waitForTimeout(1500);
  const pv = page.getByRole('button', { name: /Xem văn bản/ }).first();
  if (await pv.count()) { await pv.click(); for (let i = 0; i < 30 && !pdfs.length; i++) await page.waitForTimeout(1000); await page.waitForTimeout(1500); await page.screenshot({ path: `${OUT}/${TAG}-3-xem-van-ban.png`, fullPage: true }); }
  log('> PDFS', JSON.stringify(pdfs));
  log('> NET', JSON.stringify(net.filter(n => !/update/.test(n.url)).slice(-6)));
};
