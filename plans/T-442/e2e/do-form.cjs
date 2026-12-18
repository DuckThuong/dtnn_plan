// T-442 ca 6 — dò form (CHỈ ĐỌC, ALLOW_WRITE=0): mở URL=..., bấm nút có nhãn BTN (nếu có), in các ô + nút + lưới đang hiện.
const fs = require('fs');
module.exports = async ({ page, log, BASE }) => {
  const out = __dirname + '/out'; fs.mkdirSync(out, { recursive: true });
  await page.setViewportSize({ width: 1900, height: 1500 });
  await page.goto(BASE + process.env.URL);
  await page.waitForTimeout(Number(process.env.WAIT || 15000));
  for (const b of (process.env.BTN || '').split('|').filter(Boolean)) {
    const loc = page.locator(`button[aria-label="${b}"],button[title="${b}"]`).or(page.getByRole('button', { name: b, exact: true }));
    if (!(await loc.count())) { log('KHÔNG THẤY NÚT', b); continue; }
    await loc.first().click(); await page.waitForTimeout(Number(process.env.WAIT2 || 12000));
  }
  log('URL', page.url().replace(BASE, ''));
  const dump = await page.evaluate(() => {
    const vis = (e) => !!e.offsetParent;
    const labels = [...document.querySelectorAll('label')].filter(vis).map((l) => { const box = l.closest('[class*=field],[class*=col]') || l.parentElement; const i = box.querySelector('input,textarea,.p-select-label,p-select,p-treeselect'); return [l.innerText.trim().replace(/\s+/g, ' '), i ? (i.value || i.textContent || '').trim().slice(0, 80) : null, i ? (i.getAttribute('id') || i.getAttribute('formcontrolname') || i.tagName) : null]; });
    const btns = [...document.querySelectorAll('button')].filter(vis).map((b) => (b.getAttribute('aria-label') || b.title || b.innerText || '').trim().replace(/\s+/g, ' ')).filter(Boolean);
    const grids = [...document.querySelectorAll('table')].filter(vis).map((t) => [...t.querySelectorAll('thead th')].map((h) => h.innerText.trim().replace(/\s+/g, ' ')).join(' | '));
    return { labels, btns: [...new Set(btns)], grids };
  });
  log('Ô', JSON.stringify(dump.labels));
  log('NÚT', JSON.stringify(dump.btns));
  log('LƯỚI', JSON.stringify(dump.grids));
  await page.screenshot({ path: `${out}/c6-${process.env.TAG || 'do'}.png`, fullPage: true });
};
