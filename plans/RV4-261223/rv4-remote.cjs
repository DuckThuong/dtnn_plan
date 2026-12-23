// RV4 SIT/UAT (chỉ đọc): Chromium mới, context sạch, chặn mọi request ghi. node rv4-remote.cjs <ENV> <BASE> <user> <ids> <outdir> <acc.csv>
// Mật khẩu đọc từ CSV theo tên người dùng (cột "Mật khẩu"), KHÔNG in ra.
const fs = require('fs');
const { chromium } = require(String.raw`C:\Users\thuongtd6\AppData\Local\npm-cache\_npx\70c625cde90c18a8\node_modules\playwright-core`);
const [ENV, BASE, user, idsS, out, csv] = process.argv.slice(2);
const parse = (s) => { const rows = []; let r = [], f = '', q = false; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = ''; } else if (c === '\n') { r.push(f); rows.push(r); r = []; f = ''; } else if (c !== '\r') f += c; } if (f || r.length) { r.push(f); rows.push(r); } return rows; };
const row = parse(fs.readFileSync(csv, 'utf8')).find((r) => (r[5] || '').trim().toLowerCase() === user.toLowerCase());
if (!row) { console.log('NO_ACCOUNT', user); process.exit(1); }
const pass = row[6].trim();
const API = '/spec-core-service/api/config-engine/business-minutes/';
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe` });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, ignoreHTTPSErrors: true });
  const blocked = [];
  await ctx.route('**/spec-core-service/api/**', (route) => { const r = route.request(); const readOk = /\/(search|field-options|batch|lookup|grid-rows|row-flags|ref-links|count-by-status|list-status-options|render|signer-plan-preview)/i.test(r.url()); if (r.method() !== 'GET' && !readOk) { blocked.push(r.method() + ' ' + r.url()); return route.abort(); } return route.continue(); });
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + '/spec-core/', { waitUntil: 'domcontentloaded' });
    const internal = page.getByRole('button', { name: /Người dùng nội bộ Cục DTNN/ });
    if (await internal.count().catch(() => 0)) { await internal.click({ timeout: 60000 }); }
    else { await page.waitForTimeout(5000); if (await internal.count()) await internal.click(); }
    const byAcc = page.getByRole('button', { name: /Đăng nhập bằng tài khoản/ });
    if (await byAcc.count().catch(() => 0)) await byAcc.click();
    const u = page.getByRole('textbox', { name: /Tài khoản/ }).first(); await u.waitFor({ timeout: 60000 }); await u.fill(user);
    await page.getByRole('textbox', { name: /Mật khẩu/ }).first().fill(pass);
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
    await page.waitForURL(/\/spec-core\//, { timeout: 90000 }); await page.waitForTimeout(3000);
    console.log('LOGIN OK', ENV, user);
    for (const id of idsS.split(',')) {
      const info = await page.evaluate(async ({ API, id }) => {
        const get = async (p) => { const r = await fetch(p, { credentials: 'include', headers: { accept: 'application/json', 'x-doc-screen': 'DOCUMENT_DYNAMIC' } }); return { s: r.status, j: await r.json().catch(() => null) }; };
        const d = await get(API + id); const x = d.j?.data || {}; const g = (x.gridAttrs?.GOODS || [])[0] || {};
        const uom = g.GOODS_ID ? await get(API + 'field-options?' + new URLSearchParams({ code: 'LNK', fieldKey: 'UOM', gridKey: 'GOODS', 'p.GOODS_ID': g.GOODS_ID })) : null;
        const pm = await get(API + 'field-options?' + new URLSearchParams({ code: 'LNK', fieldKey: 'PAYMENT_METHOD', 'p.CONTRACT_NO': x.attrs?.CONTRACT_NO || '', 'p.DECISION_NO': x.attrs?.DECISION_NO || '' }));
        return { s: d.s, docNo: x.docNo, st: x.approvalStatus, pmSaved: x.attrs?.PAYMENT_METHOD, contract: x.attrs?.CONTRACT_NO, goods: { g: g.GOODS_ID, uom: g.UOM, qty: g.DOC_QTY, price: g.UNIT_PRICE, amt: g.AMOUNT }, uomSrc: uom && (uom.j?.data ?? uom.s), pmSrc: pm.j?.data ?? pm.s };
      }, { API, id });
      console.log(`API|${ENV}|${id}|${JSON.stringify(info)}`);
      for (const [suffix, path] of [['', 'render?view=true'], ['-mau-hien-hanh', 'render-current-template']]) {
        const b64 = await page.evaluate(async (p) => { const r = await fetch(p, { credentials: 'include', headers: { 'x-doc-screen': 'DOCUMENT_DYNAMIC' } }); if (!r.ok) return 'ERR' + r.status; const a = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }, API + id + '/' + path);
        if (b64.startsWith('ERR')) console.log(`PDF|${ENV}|${id}${suffix}|${b64}`); else { fs.writeFileSync(`${out}/${ENV}-lnk-${id}${suffix}.pdf`, Buffer.from(b64, 'base64')); console.log(`PDF|${ENV}|${id}${suffix}|OK`); }
      }
      await page.goto(`${BASE}/spec-core/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=LNK&mode=view`); await page.waitForTimeout(15000);
      const ui = await page.evaluate(() => { const l = [...document.querySelectorAll('label')].find((e) => /Hình thức thanh toán/.test(e.textContent)); const box = l && (l.closest('[class*=field],[class*=col]') || l.parentElement); const i = box && box.querySelector('input,textarea,.p-select-label'); const pm = i ? (i.value || i.textContent || '').trim() : 'NOT_FOUND'; const grid = [...document.querySelectorAll('table tr')].map((tr) => [...tr.querySelectorAll('th,td')].map((c) => (c.querySelector('input')?.value ?? c.textContent).replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ')).filter((t) => /Kg|Tấn|Gạo|Thóc|Muối/i.test(t)).slice(0, 2); const banner = [...document.querySelectorAll('*')].map((e) => e.childElementCount === 0 ? e.textContent : '').find((t) => /Từ chối tại khối/.test(t || '')) || ''; return { pm, grid, banner: banner.trim().slice(0, 120) }; });
      console.log(`UI|${ENV}|${id}|${JSON.stringify(ui)}`);
      await page.screenshot({ path: `${out}/${ENV}-lnk-${id}-form.png`, fullPage: true });
    }
  } catch (e) { console.log('ERR', e.message.split('\n')[0]); await page.screenshot({ path: `${out}/${ENV}-err.png` }).catch(() => {}); }
  console.log('BLOCKED', JSON.stringify(blocked));
  await browser.close();
})();
