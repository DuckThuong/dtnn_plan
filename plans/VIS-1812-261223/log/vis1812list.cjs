// VIS-1812: màn Tra cứu nhập hàng (tab theo bước) — bắt response search của chính màn, tìm id mục tiêu. TAG, OUT, CASES=tab|goods|method|ids(,);...
module.exports = async ({ page, log, BASE }) => {
  const tag = process.env.TAG; const out = process.env.OUT;
  for (const c of (process.env.CASES || '').split(';').filter(Boolean)) {
    const [tab, goods, method, idsS, no] = c.split('|'); const ids = idsS.split(',').map(Number);
    const seen = []; const reqBodies = [];
    const h = async (r) => {
      if (!/business-minutes\/search/.test(r.url())) return;
      try { const j = await r.json(); const rows = j.data?.content ?? j.content ?? []; seen.push({ total: j.data?.totalElements ?? j.totalElements, ids: rows.map((x) => x.docHeaderId) }); reqBodies.push(r.request().postData()); } catch { /* bỏ */ }
    };
    page.on('response', h);
    try {
      await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT?goods=${goods}&method=${method}&tab=${tab}`);
      await page.waitForTimeout(12000);
      if (no) {
        const box = page.locator('input[placeholder*="Số" i]').first();
        if (await box.count()) { await box.fill(no); await page.keyboard.press('Enter'); await page.waitForTimeout(6000); }
      }
      const found = ids.map((id) => `${id}:${seen.some((s) => s.ids.includes(id)) ? 'THAY' : 'KHONG'}`);
      log(`UILIST|${tag}|tab=${tab}|${goods}|${method}|searches=${seen.length}|totals=${seen.map((s) => s.total).join(',')}|${found.join(' ')}`);
      log(`UILIST-REQ|${tag}|${(reqBodies[reqBodies.length - 1] || '').slice(0, 300)}`);
      await page.screenshot({ path: `${out}/${tag}-tracuu-${tab}.png` });
    } catch (e) { log(`UILIST|${tag}|${tab}|ERR ${e.message.split('\n')[0]}`); }
    page.off('response', h);
  }
};
