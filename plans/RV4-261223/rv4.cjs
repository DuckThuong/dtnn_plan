// RV4 (chỉ đọc): LNK — ĐVT, Hình thức thanh toán, PDF Xem văn bản, chân ký. IDS=id,id. Lưu PDF + ảnh vào OUT.
const fs = require('fs'); const CE = '/config-engine/api';
module.exports = async ({ page, api, log, BASE }) => {
  const env = process.env.ENVTAG; const out = process.env.OUT;
  for (const id of (process.env.IDS || '').split(',').filter(Boolean)) {
    const d = await api('GET', `${CE}/business-minutes/${id}`); const x = d.body?.data || {};
    const rows = x.gridAttrs?.GOODS || [];
    log(`API|${env}|${id}|${d.status}|${x.docNo}|${x.approvalStatus}|PAYMENT_METHOD(saved)=${JSON.stringify(x.attrs?.PAYMENT_METHOD)}|CONTRACT_NO=${x.attrs?.CONTRACT_NO}|GOODS=${JSON.stringify(rows.map((r) => ({ g: r.GOODS_ID, uom: r.UOM, qty: r.DOC_QTY, price: r.UNIT_PRICE, amt: r.AMOUNT })))}`);
    if (rows[0]) {
      const q = new URLSearchParams({ code: 'LNK', fieldKey: 'UOM', gridKey: 'GOODS', 'p.GOODS_ID': rows[0].GOODS_ID });
      const o = await api('GET', `${CE}/business-minutes/field-options?${q}`);
      log(`SRC-UOM|${env}|${id}|${o.status}|${JSON.stringify(o.body?.data ?? o.body).slice(0, 200)}`);
    }
    const q2 = new URLSearchParams({ code: 'LNK', fieldKey: 'PAYMENT_METHOD', 'p.CONTRACT_NO': x.attrs?.CONTRACT_NO || '', 'p.DECISION_NO': x.attrs?.DECISION_NO || '' });
    const o2 = await api('GET', `${CE}/business-minutes/field-options?${q2}`);
    log(`SRC-PM|${env}|${id}|${o2.status}|${JSON.stringify(o2.body?.data ?? o2.body).slice(0, 200)}`);
    const r = await api('GET', `${CE}/business-minutes/${id}/render?view=true`);
    if (r.buf && r.status === 200) { fs.writeFileSync(`${out}/${env}-lnk-${id}.pdf`, r.buf); }
    log(`RENDER|${env}|${id}|${r.status}|${r.type}|${r.buf ? r.buf.length : 0} byte`);
    try {
      await page.goto(`${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=LNK&mode=view`);
      await page.waitForTimeout(14000);
      const pm = await page.evaluate(() => { const l = [...document.querySelectorAll('label')].find((e) => /Hình thức thanh toán/.test(e.textContent)); const box = l && (l.closest('[class*=field],[class*=col]') || l.parentElement); const i = box && box.querySelector('input,textarea,.p-select-label,span.value'); return i ? (i.value || i.textContent || '').trim() : (box ? box.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : 'NOT_FOUND'); });
      const grid = await page.evaluate(() => [...document.querySelectorAll('table tr')].map((tr) => [...tr.querySelectorAll('th,td')].map((c) => (c.querySelector('input')?.value ?? c.textContent).replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ')).filter((t) => /ĐVT|Kg|Tấn|Gạo|Muối|Thóc/i.test(t)).slice(0, 4));
      log(`UI|${env}|${id}|PM=${pm}|GRID=${JSON.stringify(grid)}`);
      await page.screenshot({ path: `${out}/${env}-lnk-${id}-form.png`, fullPage: true });
    } catch (e) { log(`UI|${env}|${id}|ERR ${e.message.split('\n')[0]}`); }
  }
};
