'use strict';
// Kiem lai issue Jira tren WEB DEV. Chan moi request ghi (tru tra cuu). Khong in token/mat khau.
const { open, fs, path } = require('./lib.cjs');
const S = (p, n) => p.screenshot({ path: path.join(__dirname, n + '.png') }).catch(() => {});
const out = {};
(async () => {
  const { browser, page: p, FE } = await open('dev', process.argv[2] || 'DTNN_ADMIN');
  const blocked = []; out.blocked = blocked;
  await p.context().route('**/*', (r) => { const q = r.request(); const u = q.url();
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(q.method()) && !/openid-connect|auth\/|search|list|query|filter|find|options|render|lookup|check|page|count/i.test(u)) { blocked.push(q.method() + ' ' + u.replace(FE, '').replace(/\?.*/, '')); return r.abort(); }
    return r.continue(); });
  const step = async (n, f) => { try { out[n] = await f(); } catch (e) { out[n] = { error: String(e.message).slice(0, 300), url: p.url() }; await S(p, n + '-loi'); } };
  const btns = () => p.locator('button:visible').evaluateAll((a) => a.map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim()).filter(Boolean));
  const go = async (u, w = 7000) => { await p.goto(FE + u, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(w); };
  const fieldState = (k) => p.evaluate((key) => { const l = document.querySelector(`label[for="${key}"]`); if (!l) return 'khong thay label'; const box = l.parentElement; const i = box.querySelector('input') || document.getElementById(key); return { label: l.innerText.trim(), disabled: i ? i.disabled || i.readOnly : null, value: i ? i.value : box.innerText.trim() }; }, k);

  await step('PM2530', async () => {
    await go('/document-dynamic/menu/NHAP_HANG_QT?goods=LT&method=NHAP_DTHAU');
    const r = { url: p.url(), btn1: (await btns()).slice(0, 40) };
    const adv = p.locator('button:visible').filter({ hasText: /Lọc nâng cao|Bộ lọc|Tìm kiếm nâng cao/i }).first();
    if (await adv.count()) { await adv.click(); await p.waitForTimeout(2000); }
    await S(p, 'pm2530-0-loc');
    const dps = p.locator('cmm-datepicker:visible, p-datepicker:visible'); r.soLich = await dps.count(); r.lich = [];
    for (let i = 0; i < Math.min(r.soLich, 8); i++) {
      const inp = dps.nth(i).locator('input').first(); if (!(await inp.count())) continue;
      await inp.click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(800);
      const panel = await p.locator('.p-datepicker-panel:visible').first().innerText().catch(() => '');
      const ph = await inp.getAttribute('placeholder');
      const it = { ph, namNay: /Năm nay/.test(panel), homNay: /Hôm nay/.test(panel) };
      if (it.namNay) { await S(p, 'pm2530-1-lich-nam'); await p.locator('button:visible').filter({ hasText: /Năm nay/ }).first().click(); await p.waitForTimeout(800); it.sauBam = await inp.inputValue(); }
      r.lich.push(it); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    }
    return r;
  });
  await step('PM2550_PM2546_QLVB', async () => {
    await go('/document-management/create', 9000);
    const bb = async (s) => { const l = p.locator(s).first(); return (await l.count()) ? l.boundingBox() : null; };
    const h = await bb('[data-testid="form-header-outside"]'), a = await bb('[data-testid="form-header-actions"]'), b = await bb('.document-management-detail__bar');
    await S(p, 'pm2550-qlvb-create');
    return { h, a, b, trenThanh: !!(h && b && h.y + h.height <= b.y + 1), canPhai: !!(h && a && Math.abs(h.x + h.width - 25 - a.x - a.width) <= 2), nut: await btns() };
  });
  for (const [n, u] of [
    ['BKCH_37389', '/document-dynamic/menu/NHAP_HANG_QT/37389?docCode=BKCH&mode=edit&goods=LT&method=NHAP_DTHAU'],
    ['BKCH_37888', '/document-dynamic/menu/NHAP_HANG_QT/37888?docCode=BKCH&mode=edit&goods=LT&method=NHAP_DTHAU'],
    ['BKCH_38199_daduyet', '/document-dynamic/menu/NHAP_HANG_QT/38199?docCode=BKCH&mode=view&goods=LT&method=NHAP_DTHAU'],
    ['LNK_38214', '/document-dynamic/menu/NHAP_HANG_QT/38214?docCode=LNK&mode=edit&goods=LT&method=NHAP_DTHAU'],
  ]) await step(n, async () => { await go(u, 9000); await S(p, n); return { url: p.url(), SIGN_DATE: await fieldState('SIGN_DATE'), DOC_DATE: await fieldState('DOC_DATE'), labels: n.startsWith('BKCH') ? await p.locator('label').evaluateAll((l) => l.filter((x) => /ngày/i.test(x.innerText)).map((x) => (x.getAttribute('for') || '') + '=' + x.innerText.trim())) : undefined, nut: (await btns()).filter((x) => /gửi|lưu|trình/i.test(x)) }; });
  fs.writeFileSync(path.join(__dirname, 'ket-qua-1.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})().catch((e) => { console.error('LOI ' + e.message); process.exit(1); });
