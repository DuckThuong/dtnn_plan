module.exports = async ({ page, log, BASE }) => {
  await page.goto(BASE + process.env.URL); await page.waitForTimeout(9000);
  const r = await page.evaluate(() => { const els = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && /Chọn Đơn vị\/vị trí lưu kho/.test(e.textContent || '')); return els.map((e) => { const ch = []; let p = e; for (let i = 0; i < 5 && p; i++, p = p.parentElement) ch.push(p.tagName + '.' + (p.className || '').toString().slice(0, 70)); return ch.join(' < '); }); });
  log(r.join('\n'));
};
