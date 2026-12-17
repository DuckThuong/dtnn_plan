// D53 (T-444): mở BKCH đã lưu (mode=view) -> đọc ô Số QĐ / Ngày ký QĐ. Chỉ đọc.  CASES=tag|docId|goods|root;...
module.exports = async ({ page, log, BASE }) => {
  const out = __dirname + '/out';
  await page.setViewportSize({ width: 1700, height: 1400 });
  for (const c of process.env.CASES.split(';').filter(Boolean)) {
    const [tag, id, goods, root] = c.split('|');
    await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=BKCH&mode=view&goods=${goods}&method=NHAP_DCNB&treeRoot=${root}`);
    await page.getByText('Xem văn bản').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(6000);
    const vals = await page.evaluate(() => [...document.querySelectorAll('label')].filter((l) => l.offsetParent).map((l) => { const box = l.closest('[class*=field],[class*=col]') || l.parentElement; const i = box.querySelector('input,textarea,.p-select-label'); return [l.innerText.trim().replace(/\s+/g, ' '), i ? (i.value || i.textContent || '').trim() : null]; }));
    log('VIEW', tag, id, JSON.stringify(vals.filter((v) => /QĐ|Số bảng kê/i.test(v[0]))));
    await page.screenshot({ path: `${out}/${tag}-view.png` });
  }
};
