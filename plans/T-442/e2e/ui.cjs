// T-442 ca 6 — điều khiển giao diện theo STEPS (JSON mảng). Ghi thật chỉ khi run.ps1 -Write. Mật khẩu không in.
// Bước: {go:url} | {pick:[nhãn, lựa chọn]} | {type:[nhãn, giá trị]} | {date:[nhãn, dd/mm/yyyy]} | {click:nhãn nút} | {cellPick:[cột, lựa chọn, dòng]} | {cellType:[cột, giá trị, dòng]} | {upload:[nhãn input|'', path]} | {wait:ms} | {dump:tag} | {shot:tag} | {opts:nhãn}
const fs = require('fs');
module.exports = async ({ page, log, BASE, blocked }) => {
  const out = __dirname + '/out'; fs.mkdirSync(out, { recursive: true });
  await page.setViewportSize({ width: 1900, height: 1500 });
  const resp = [];
  page.on('response', async (r) => { const m = r.request().method(); if (m !== 'GET' && /\/api\//.test(r.url()) && !/field-options|search|row-flags|ref-links|preview|render|signer-plan/.test(r.url())) { let t = ''; try { t = (await r.text()).slice(0, 600); } catch { /* */ } resp.push(`${m} ${r.url().replace(/^https?:\/\/[^/]+/, '')} ${r.status()} ${t}`); log('RESP', m, r.url().replace(/^https?:\/\/[^/]+/, ''), r.status(), t.replace(/eyJ[\w.-]+/g, '***')); } });
  const box = async (label) => {
    const l = page.locator('label:visible').filter({ hasText: new RegExp('^\\s*' + label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).first();
    if (!(await l.count())) throw new Error('không thấy nhãn ' + label);
    return l.locator('xpath=ancestor::*[self::div][.//input or .//p-select or .//p-treeselect or .//textarea][1]');
  };
  const chooseOpt = async (text) => {
    const panel = page.locator('.p-select-overlay:visible, .p-treeselect-overlay:visible, .p-autocomplete-overlay:visible, .p-overlay:visible').last();
    const f = panel.locator('input[type=text]:visible').first();
    if (await f.count()) { await f.fill(text); await page.waitForTimeout(1500); }
    const o = panel.locator('[role=option], li, .p-tree-node-label, .p-treenode-label').filter({ hasText: text }).first();
    if (!(await o.count())) { const all = await panel.locator('[role=option], li, .p-tree-node-label').allInnerTexts(); throw new Error(`không có lựa chọn "${text}" — có: ${JSON.stringify(all.slice(0, 30))}`); }
    await o.click(); await page.waitForTimeout(1500);
  };
  const dump = async (tag) => {
    const d = await page.evaluate(() => {
      const vis = (e) => !!e.offsetParent;
      const labels = [...document.querySelectorAll('label')].filter(vis).map((l) => { const b = l.closest('[class*=field],[class*=col]') || l.parentElement; const i = b.querySelector('input,textarea,.p-select-label,.p-treeselect-label'); return [l.innerText.trim().replace(/\s+/g, ' '), i ? (i.value || i.textContent || '').trim().slice(0, 80) : null]; });
      const grids = [...document.querySelectorAll('table')].filter(vis).map((t) => ({ head: [...t.querySelectorAll('thead th')].map((h) => h.innerText.trim().replace(/\s+/g, ' ')), rows: [...t.querySelectorAll('tbody tr')].slice(0, 5).map((tr) => [...tr.querySelectorAll('td')].map((td) => { const i = td.querySelector('input,textarea,.p-select-label'); return ((i && (i.value || i.textContent)) || td.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 50); })) }));
      const btns = [...new Set([...document.querySelectorAll('button')].filter(vis).map((b) => (b.getAttribute('aria-label') || b.title || b.innerText || '').trim().replace(/\s+/g, ' ')).filter(Boolean))];
      const msg = [...document.querySelectorAll('.p-toast-message,.p-message,[role=alert],.p-error,small.p-invalid,.text-red-500')].filter(vis).map((e) => e.innerText.trim().replace(/\s+/g, ' ')).filter(Boolean);
      const dlg = [...document.querySelectorAll('.p-dialog')].filter(vis).map((e) => e.innerText.trim().replace(/\s+/g, ' ').slice(0, 800));
      return { labels, grids, btns, msg, dlg };
    });
    log('DUMP', tag, 'URL', page.url().replace(BASE, ''));
    log(' Ô', JSON.stringify(d.labels));
    for (const g of d.grids) log(' LƯỚI', JSON.stringify(g));
    log(' NÚT', JSON.stringify(d.btns));
    if (d.msg.length) log(' THÔNG BÁO', JSON.stringify(d.msg));
    if (d.dlg.length) log(' HỘP THOẠI', JSON.stringify(d.dlg));
    await page.screenshot({ path: `${out}/c6-${tag}.png`, fullPage: true });
  };
  const cell = async (col, row) => {
    const t = page.locator('table:visible').filter({ has: page.locator('thead th', { hasText: col }) }).first();
    const heads = await t.locator('thead th').allInnerTexts();
    const idx = heads.findIndex((h) => h.trim().replace(/\s+/g, ' ').startsWith(col));
    if (idx < 0) throw new Error('không thấy cột ' + col + ' trong ' + JSON.stringify(heads));
    return t.locator('tbody tr').nth((row || 1) - 1).locator('td').nth(idx);
  };
  const steps = JSON.parse(process.env.STEPS || '[]');
  for (const s of steps) {
    const k = Object.keys(s)[0]; const v = s[k];
    try {
      if (k === 'go') { await page.goto(BASE + v); await page.waitForTimeout(12000); }
      else if (k === 'pick') { const b = await box(v[0]); await b.locator('p-select, p-treeselect, .p-select, .p-treeselect, p-autocomplete input').first().click(); await page.waitForTimeout(1500); await chooseOpt(v[1]); }
      else if (k === 'opts') { const b = await box(v); await b.locator('p-select, p-treeselect, .p-select, .p-treeselect').first().click(); await page.waitForTimeout(2500); const all = await page.locator('.p-select-overlay:visible [role=option], .p-treeselect-overlay:visible .p-tree-node-label, .p-overlay:visible [role=option]').allInnerTexts(); log('LỰA CHỌN', v, JSON.stringify(all.slice(0, 40))); await page.keyboard.press('Escape'); }
      else if (k === 'type') { const b = await box(v[0]); const i = b.locator('input:visible, textarea:visible').first(); await i.fill(v[1]); await i.press('Tab'); await page.waitForTimeout(800); }
      else if (k === 'date') { const b = await box(v[0]); const i = b.locator('input:visible').first(); await i.click(); await i.fill(v[1]); await page.keyboard.press('Escape'); await i.press('Tab'); await page.waitForTimeout(800); }
      else if (k === 'click') { const loc = page.locator(`button[aria-label="${v}"]:visible, button[title="${v}"]:visible`).or(page.getByRole('button', { name: v, exact: true })).or(page.locator('button:visible').filter({ hasText: new RegExp('^\\s*' + v + '\\s*$') })); if (!(await loc.count())) throw new Error('không thấy nút ' + v); await loc.last().click(); await page.waitForTimeout(4000); }
      else if (k === 'cellPick') { const c = await cell(v[0], v[2]); await c.locator('p-select, .p-select, p-treeselect, .p-treeselect').first().click(); await page.waitForTimeout(1500); await chooseOpt(v[1]); }
      else if (k === 'cellType') { const c = await cell(v[0], v[2]); const i = c.locator('input:visible').first(); await i.click(); await i.fill(v[1]); await i.press('Tab'); await page.waitForTimeout(800); }
      else if (k === 'upload') { const i = v[0] ? (await box(v[0])).locator('input[type=file]') : page.locator('input[type=file]'); await i.first().setInputFiles(v[1]); await page.waitForTimeout(3000); }
      else if (k === 'wait') await page.waitForTimeout(v);
      else if (k === 'dump') await dump(v);
      else if (k === 'shot') await page.screenshot({ path: `${out}/c6-${v}.png`, fullPage: true });
      log('OK', k, JSON.stringify(v));
    } catch (e) { log('LỖI BƯỚC', k, JSON.stringify(v), e.message.split('\n')[0]); await dump('loi-' + k); break; }
  }
};
