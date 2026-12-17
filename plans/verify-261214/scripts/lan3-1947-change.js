'use strict';
/* PM-1947 lần 3 — admin_dtnn (QTK CC-HN) đổi người ký bước đang chờ của BKCH/0556/2026/CC-HN (19273) qua GIAO DIỆN.
 * argv[2] = 'probe' (chặn mọi ghi, chỉ xem popup), 'to-admin' (→ admin_dtnn), 'back' (→ argv[3], mặc định thukho_luong).
 * Chỉ mở đúng PUT /config-engine/api/business-minutes/19273/signer-admin; mọi non-GET khác bị chặn + ghi log. */
const fs = require('fs'); const path = require('path');
const { open, WEB } = require('./lead-pwh-write.js');
const MODE = process.argv[2] || 'probe';
const TO = MODE === 'to-admin' ? 'admin_dtnn' : (process.argv[3] || 'thukho_luong');
const ID = 19273;
const DOC_NO = 'BKCH/0556/2026/CC-HN';
const OUT = path.resolve(__dirname, '..', 'PM-1947', 'lan-3', MODE);
fs.mkdirSync(OUT, { recursive: true });
const allowWrites = MODE === 'probe' ? [] : [{ method: 'PUT', re: new RegExp('^/config-engine/api/business-minutes/' + ID + '/signer-admin$') }];

(async () => {
  const s = await open({ outDir: OUT, allowWrites });
  const { page } = s;
  const log = { mode: MODE, to: TO, allowWrites: allowWrites.map((a) => a.method + ' ' + a.re) };
  const READ_POST = /(field-options\/batch|grid-rows|\/search|render|preview|export|template|download|protocol\/openid-connect)/i;
  const strictBlocked = [];
  await s.context.route('**/*', (r) => {
    const q = r.request(); const m = q.method(); const u = q.url();
    if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return r.fallback();
    const p = u.startsWith(WEB + '/') ? new URL(u).pathname : u;
    if (allowWrites.some((a) => a.method === m && a.re.test(p))) return r.fallback();
    if (m === 'POST' && READ_POST.test(u)) return r.fallback();
    strictBlocked.push({ at: new Date().toISOString(), method: m, url: u.replace(WEB, ''), body: (q.postData() || '').slice(0, 5000) });
    return r.abort();
  });
  async function shot(name) { await page.screenshot({ path: path.join(OUT, name + '.png') }); }
  async function myWork(label) {
    const r = await s.apiGet('/config-engine/api/my-work/summary');
    let d = null; try { d = JSON.parse(r.text).data; } catch (_) { /* */ }
    const pending = (d && d.pending) || [];
    const hit = pending.filter((x) => x.ownerId === ID);
    log[label] = { at: new Date().toISOString(), http: r.status, pendingCount: d && d.pendingCount, hit };
    s.save('api-my-work-' + label + '.json', { at: log[label].at, http: r.status, pendingCount: d && d.pendingCount, item19273: hit, pendingTop: pending.slice(0, 15).map((x) => ({ ownerId: x.ownerId, code: x.code, stepName: x.stepName, actionAt: x.actionAt })) });
    console.log(label, r.status, JSON.stringify(hit));
  }
  try {
    await myWork('truoc');
    const optBefore = await s.apiGet('/config-engine/api/business-minutes/' + ID + '/signer-admin/options');
    let ob = null; try { ob = JSON.parse(optBefore.text).data; } catch (_) { /* */ }
    log.optionsBefore = ob ? { stepKey: ob.stepKey, stepName: ob.stepName, current: ob.currentAssignee, candidates: (ob.candidates || []).length, toIn: (ob.candidates || []).some((c) => c.username.toLowerCase() === TO) } : optBefore.text.slice(0, 400);
    console.log('options', JSON.stringify(log.optionsBefore));
    await page.goto(WEB + '/document-dynamic/menu/NHAP_HANG_QT/' + ID + '?docCode=BKCH&mode=view&goods=MUOI&method=NHAP_DCNB', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(12000);
    await shot('1-chi-tiet');
    await page.locator('[data-testid="change-signer-button"]').first().click();
    await page.waitForTimeout(5000);
    const dlg = page.locator('dtnn-change-signer-dialog');
    log.dialogText = (await dlg.innerText()).slice(0, 500);
    await dlg.locator('cmm-select').first().click();
    await page.waitForTimeout(1500);
    const filter = page.locator('.p-select-overlay input, .p-select-filter, .p-dropdown-filter').first();
    if (await filter.count()) { await filter.fill(TO); await page.waitForTimeout(1500); }
    const opt = page.locator('li[role=option]').filter({ hasText: '(' + TO + ')' });
    log.optionCount = await opt.count();
    if (!log.optionCount) throw new Error('không thấy lựa chọn ' + TO);
    await opt.first().click();
    await page.waitForTimeout(1000);
    await shot('2-popup-da-chon');
    if (MODE === 'probe') { log.note = 'probe: không bấm Xác nhận'; } else {
      log.confirmAt = new Date().toISOString();
      await dlg.locator('button[type=submit]').first().click();
      await page.waitForTimeout(8000);
      log.toasts = await page.locator('.p-toast-message').allInnerTexts();
      await shot('3-sau-xac-nhan');
      await myWork('sau');
      await page.goto(WEB + '/', { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(12000);
      const card = page.locator('dtnn-my-work-task-item').filter({ hasText: DOC_NO });
      log.cardCount = await card.count();
      if (log.cardCount) {
        log.cardText = await card.first().innerText();
        await card.first().scrollIntoViewIfNeeded();
        await card.first().screenshot({ path: path.join(OUT, '4-viec-cua-toi-the-19273.png') });
      }
      await shot('4-viec-cua-toi');
      const optAfter = await s.apiGet('/config-engine/api/business-minutes/' + ID + '/signer-admin/options');
      let oa = null; try { oa = JSON.parse(optAfter.text).data; } catch (_) { /* */ }
      log.optionsAfter = oa ? { stepKey: oa.stepKey, current: oa.currentAssignee, candidates: (oa.candidates || []).length, thukhoIn: (oa.candidates || []).some((c) => c.username.toLowerCase() === 'thukho_luong') } : optAfter.text.slice(0, 400);
    }
  } catch (e) { log.error = e.message; await shot('loi').catch(() => {}); }
  finally {
    log.strictBlocked = strictBlocked; log.blocked = s.blocked; log.allowed = s.allowed.map((a) => ({ at: a.at, method: a.method, url: a.url, body: a.body }));
    log.writeResponses = s.responses.filter((r) => r.method === 'PUT');
    fs.writeFileSync(path.join(OUT, 'log.json'), JSON.stringify(log, null, 2), 'utf8');
    console.log(JSON.stringify({ err: log.error, allowed: log.allowed, strictBlocked: strictBlocked.map((b) => b.method + ' ' + b.url), toasts: log.toasts, cardCount: log.cardCount, cardText: log.cardText, optionsAfter: log.optionsAfter, writeResponses: log.writeResponses }, null, 1));
    await s.close();
  }
})().catch((e) => { console.error('LỖI ' + e.message); process.exit(1); });
