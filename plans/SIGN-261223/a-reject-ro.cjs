// PM-2561 chỉ đọc: chi tiết chứng từ (BE local) canSign/canReject/signedByCurrentUser + so DEV; mở FE local, đếm nút Từ chối. Không bấm.
const CE = '/config-engine/api'; const OUT = __dirname + '/out';
module.exports = async ({ page, ctx, api, log, BASE, auth }) => {
  const ids = (process.env.IDS || '6460,11840,2201').split(',').map(Number);
  for (const id of ids) {
    const r = await api('GET', `${CE}/business-minutes/${id}`); const d = (r.body && r.body.data) || {};
    log('LOCAL', id, r.status, JSON.stringify({ type: d.docTypeCode, no: d.docNo, dir: d.direction, st: d.approvalStatus, canSign: d.canSign, canReject: d.canReject, signedByCurrentUser: d.signedByCurrentUser }));
    try { const x = await ctx.request.fetch(`${BASE}${CE}/business-minutes/${id}`, { headers: { authorization: auth } }); const j = JSON.parse((await x.body()).toString('utf8')).data || {};
      log('DEV  ', id, x.status(), JSON.stringify({ canSign: j.canSign, canReject: j.canReject, signedByCurrentUser: j.signedByCurrentUser })); } catch (e) { log('DEV ERR', id, e.message.split('\n')[0]); }
    await page.goto(`${BASE}/document-management/${id}`); await page.waitForTimeout(9000);
    const btns = (await page.locator('button:visible').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
    const rej = btns.filter((t) => /^Từ chối$/.test(t)); const appr = btns.filter((t) => /Phê duyệt|Ký duyệt|^Duyệt$/.test(t));
    const rb = page.locator('button:visible').filter({ hasText: /^\s*Từ chối\s*$/ });
    for (let i = 0; i < await rb.count(); i++) { const b = rb.nth(i); log('BTN-TuChoi', id, 'disabled=' + await b.isDisabled(), 'class=' + ((await b.getAttribute('class')) || '').slice(0, 120), 'outer=' + (await b.evaluate((e) => (e.parentElement || e).outerHTML.replace(/\s+/g, ' ').slice(0, 300)))); }
    log('UI', id, 'TuChoi=' + rej.length, 'PheDuyet=' + appr.length, 'BUTTONS=' + JSON.stringify(btns).slice(0, 400));
    await page.screenshot({ path: `${OUT}/a-${id}.png`, fullPage: false });
  }
};
