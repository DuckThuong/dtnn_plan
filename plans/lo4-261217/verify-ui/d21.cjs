// D21 UI: BBKK QĐ kiểm kê chỉ Muối (08/QĐ-CC-HN), hàng LT -> chọn vị trí lô -> nạp hàng -> không còn dòng Gạo.
const OUT = __dirname + '/out'; const TAG = process.env.TAG || 'd21-lt'; const PICK = (process.env.PICK || '').trim();
module.exports = async ({ page, api, log, BASE }) => {
  const rows = []; page.on('response', async (r) => { if (/grid-rows$/.test(r.url().split('?')[0]) && r.request().method() === 'POST') { let b = ''; try { b = await r.text(); } catch {} rows.push({ req: r.request().postData(), res: b }); } });
  await page.goto(BASE + process.env.URL); await page.waitForTimeout(7000);
  const sel = page.locator('.p-select'); log('SO P-SELECT', await sel.count());
  const labels = await page.locator('.p-select').evaluateAll((a) => a.map((x, i) => i + ':' + (x.closest('div[class*=col],div') ? (x.parentElement.innerText || '').replace(/\s+/g, ' ').slice(0, 50) : '')));
  log('SELECTS', JSON.stringify(labels));
  const opts = async (i) => { await sel.nth(i).click(); await page.waitForTimeout(1200); const o = (await page.locator('[role=option]').allTextContents()).map((x) => x.trim()); return o; };
  const o0 = await opts(0); log('SO QD options', JSON.stringify(o0)); 
  const qd = page.locator('[role=option]').filter({ hasText: /08\/QĐ-CC-HN/ }).first(); if (await qd.count()) { await qd.click(); await page.waitForTimeout(2500); } else { await page.keyboard.press('Escape'); log('KHONG THAY QD 08'); }
  const o1 = await opts(1); log('LOAI KK options', JSON.stringify(o1)); await page.keyboard.press('Escape');
  await page.screenshot({ path: `${OUT}/${TAG}-1.png`, fullPage: true });
  log('NUT', JSON.stringify(await page.locator('button').evaluateAll((a) => a.map((x) => (x.innerText || x.title || x.getAttribute('aria-label') || '').trim()).filter(Boolean))));
  log('GRID-ROWS calls', rows.length, JSON.stringify(rows.map((x) => ({ req: x.req && x.req.slice(0, 300), res: x.res.slice(0, 300) }))));
};
