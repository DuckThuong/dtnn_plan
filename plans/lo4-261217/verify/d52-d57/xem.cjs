// Mở chứng từ (mode=view) → bấm "Xem văn bản" → lưu PDF + ảnh + tiêu đề cột lưới (DOM). Chỉ đọc (harness chặn ghi).
// CASES=tag|docId|docCode|goods|method|root;...  OUT=<thư mục>
const fs = require('fs');
module.exports = async ({ page, log, BASE }) => {
  const out = process.env.OUT; fs.mkdirSync(out, { recursive: true });
  const nonGet = [];
  page.on('request', (r) => { if (r.method() !== 'GET' && /\/api\//.test(r.url())) nonGet.push(r.method() + ' ' + r.url().replace(BASE, '').split('?')[0]); });
  await page.setViewportSize({ width: 1600, height: 1400 });
  for (const c of (process.env.CASES || '').split(';').filter(Boolean)) {
    const [tag, id, code, goods, method, root] = c.split('|');
    const url = `${BASE}/document-dynamic/menu/NHAP_HANG_QT/${id}?docCode=${code}&mode=view&goods=${goods}&method=${method}&treeRoot=${root}`;
    log('\n######', tag, url.replace(BASE, ''));
    try {
      await page.goto(url);
      await page.getByText('Xem văn bản').first().waitFor({ timeout: 120000 });
      await page.waitForTimeout(5000);
      const heads = await page.evaluate(() => [...document.querySelectorAll('table')].map((t) => [...t.querySelectorAll('thead th, thead td')].map((x) => x.innerText.trim().replace(/\s+/g, ' ')).filter(Boolean)).filter((a) => a.length));
      log('DOM th:', JSON.stringify(heads));
      await page.screenshot({ path: `${out}/${tag}-0-form.png` });
      const respP = page.waitForResponse((r) => new RegExp(`/business-minutes/${id}(/render|\\?includeDocument=true)`).test(r.url()), { timeout: 120000 }).catch(() => null);
      await page.locator('button').filter({ hasText: 'Xem văn bản' }).first().click();
      const r = await respP;
      if (r) {
        log('RENDER REQ', r.request().method(), r.url().replace(BASE, ''), r.status(), r.headers()['content-type']);
        const buf = await r.body(); let pdf = null;
        if (/pdf/.test(r.headers()['content-type'] || '')) pdf = buf;
        else { try { const j = JSON.parse(buf.toString('utf8')); const b64 = j?.data?.document?.base64Content; if (b64) pdf = Buffer.from(b64, 'base64'); else log('documentError', j?.data?.documentError); } catch { /* ignore */ } }
        if (pdf) { fs.writeFileSync(`${out}/${tag}.pdf`, pdf); log('PDF saved', pdf.length); }
      } else log('KHÔNG thấy request render');
      await page.waitForTimeout(6000);
      await page.screenshot({ path: `${out}/${tag}-1-xem-van-ban.png` });
    } catch (e) { log('ERR', tag, e.message.split('\n')[0]); await page.screenshot({ path: `${out}/${tag}-err.png` }); }
  }
  log('NON-GET đã đi qua:', JSON.stringify([...new Set(nonGet)]));
};
