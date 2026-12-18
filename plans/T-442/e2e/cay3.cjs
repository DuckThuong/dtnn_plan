// T-442 vòng 1 (b): mở ⊕ chứng từ, đọc Số QĐ + bắt phản hồi field-options/batch cho các ô T-446 (kho / hàng / lượng / giá). KHÔNG Lưu.
const KEYS = /WAREHOUSE_ID|GOODS_ID|CONTRACT_GOODS_ID|DOC_QTY|UNIT_PRICE|TRANSFER_PRICE|DELIVERER_WAREHOUSE_ID/;
module.exports = async ({ page, log, BASE }) => {
  await page.setViewportSize({ width: 1900, height: 1500 });
  let cur = null;
  page.on('response', async (r) => {
    if (!/field-options\/batch/.test(r.url()) || !cur) return;
    try {
      const req = JSON.parse(r.request().postData() || '{}');
      const body = await r.json();
      const data = body && (body.data !== undefined ? body.data : body);
      const items = Array.isArray(req) ? req : req.items || req.fields || req.requests || [];
      const reqKeys = JSON.stringify(items).match(/"(fieldKey|key|field)":"[A-Z_]+"/g) || [];
      const entries = Array.isArray(data) ? data.map((d, i) => [d.fieldKey || d.key || (items[i] && (items[i].fieldKey || items[i].key)) || i, d.options || d.items || d.data || d]) : Object.entries(data || {});
      if (process.env.RAW) log('REQ', cur, r.request().postData().slice(0, 1500));
      for (const [k, v] of entries) {
        if (!KEYS.test(String(k))) continue;
        const arr = Array.isArray(v) ? v : (v && (v.options || v.items)) || [];
        log('OPT', cur, k, 'n=' + arr.length, JSON.stringify(arr.slice(0, 6)).slice(0, 700));
      }
      if (!entries.length) log('OPT-RAW', cur, reqKeys.join(','), JSON.stringify(body).slice(0, 300));
    } catch (e) { log('OPT-ERR', e.message); }
  });
  for (const c of (process.env.CASES || '').split(';').filter(Boolean)) {
    const [tag, id, goods, labels] = c.split('|');
    for (const label of labels.split(',')) {
      try {
        cur = null;
        await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=QDNH&mode=view&goods=${goods}&method=NHAP_DCNB&treeRoot=${id}`);
        const add = page.locator(`button[aria-label="Thêm mới ${label}"],button[title="Thêm mới ${label}"]`);
        await add.first().waitFor({ timeout: 40000 }).catch(() => {});
        if (!(await add.count())) { log('KHÔNG CÓ ⊕', tag, label); continue; }
        cur = `${tag}/${label}`;
        await add.first().click(); await page.waitForTimeout(25000);
        const vals = await page.evaluate(() => [...document.querySelectorAll('label')].filter((l) => l.offsetParent).map((l) => { const box = l.closest('[class*=field],[class*=col]') || l.parentElement; const i = box.querySelector('input,textarea,.p-select-label'); return [l.innerText.trim().replace(/\s+/g, ' '), i ? (i.value || i.textContent || '').trim() : null]; }));
        log('Ô', cur, JSON.stringify(vals.filter((v) => /QĐ|lưu kho|cung cấp/i.test(v[0]))));
      } catch (e) { log('LỖI', label, e.message.split('\n')[0]); }
    }
  }
  cur = null;
};
