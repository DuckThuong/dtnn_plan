// T-310 E2E (CHỈ ĐỌC): mở chứng từ QUA MENU (Quản lý nhập hàng → Nhập hàng → Loại hàng/Hình thức → danh sách QĐ → click số QĐ → cây → bước → chứng từ).
// CASES = tag|goodsLabel|methodLabel|qdNo|stepLabel|docNo|docId|print(0/1)|outline(0/1) ; ...
const fs = require('fs');
module.exports = async ({ page, log, BASE }) => {
  const out = __dirname;
  const nonGet = [];
  page.on('request', (r) => { if (r.method() !== 'GET' && /\/api\//.test(r.url())) nonGet.push(r.method() + ' ' + r.url().replace(BASE, '').split('?')[0]); });
  const fitViewport = async () => {
    const h = await page.evaluate(() => {
      let m = document.documentElement.scrollHeight;
      document.querySelectorAll('*').forEach((e) => { const s = getComputedStyle(e); if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 5) m = Math.max(m, e.scrollHeight + 300); });
      return m;
    });
    await page.setViewportSize({ width: 1600, height: Math.min(Math.max(1000, h), 9000) });
    await page.waitForTimeout(2500);
    return h;
  };
  for (const c of (process.env.CASES || '').split(';').filter(Boolean)) {
    const [tag, goods, method, qdNo, stepLabel, docNo, docId, print, outline] = c.split('|');
    const pathClicked = [];
    const click = async (label, loc) => { await loc.click(); pathClicked.push(label); await page.waitForTimeout(3000); };
    log('\n######', tag, docNo);
    try {
      await page.setViewportSize({ width: 1600, height: 1000 });
      await page.goto(BASE + '/');
      await page.getByText('Quản lý nhập hàng', { exact: true }).first().waitFor({ timeout: 120000 });
      await page.waitForTimeout(3000);
      await click('Sidebar: Quản lý nhập hàng', page.getByText('Quản lý nhập hàng', { exact: true }).first());
      await click('Sidebar: Nhập hàng', page.getByText('Nhập hàng', { exact: true }).first());
      await page.waitForTimeout(3000);
      await click('Loại hàng: ' + goods, page.getByText(goods, { exact: true }).first());
      await click('Hình thức: ' + method, page.getByText(method, { exact: true }).first());
      await page.waitForTimeout(3000);
      const search = page.locator('input[placeholder*="Tìm kiếm"]').first();
      if (!(await page.getByText(qdNo, { exact: true }).count()) && (await search.count())) { await search.fill(qdNo); await search.press('Enter'); pathClicked.push('Tìm kiếm: ' + qdNo); await page.waitForTimeout(5000); }
      await click('Danh sách QĐ: click ' + qdNo, page.getByText(qdNo, { exact: true }).first());
      await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 120000 });
      await page.waitForTimeout(6000);
      const tree = page.locator('cdtnn-process-tree').first();
      await click('Cây: bước ' + stepLabel, tree.getByText(stepLabel, { exact: true }).first());
      await page.waitForTimeout(2000);
      await click('Cây: chứng từ ' + docNo, tree.getByText(docNo, { exact: false }).first());
      await page.getByText('Xem văn bản').first().waitFor({ timeout: 120000 });
      await page.getByText('Đang xử lý').first().waitFor({ state: 'hidden', timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(7000);
      log('PATH', pathClicked.join(' → '));
      log('URL sau khi mở', page.url().replace(BASE, ''), 'id khớp:', page.url().includes('/' + docId + '?'));
      const bodyTxt = await page.locator('body').innerText();
      const treeTxt = await tree.innerText().catch(() => '');
      const formTxt = bodyTxt.replace(treeTxt, '');
      const nLabel = await page.getByText('Mã QHNS', { exact: false }).count();
      log('FORM có số chứng từ', formTxt.includes(docNo) || (await page.locator(`input[value="${docNo}"]`).count()) > 0);
      log('KIỂM FORM innerText.includes("Mã QHNS") =', formTxt.includes('Mã QHNS'), '| /QHNS/i =', /QHNS/i.test(formTxt), '| số phần tử chứa "Mã QHNS" =', nLabel);
      if (outline === '1' && nLabel) {
        const info = await page.evaluate(() => {
          const els = [...document.querySelectorAll('label, span, div')].filter((e) => e.children.length === 0 && /Mã QHNS/.test(e.textContent));
          return els.map((l) => {
            let w = l; for (let i = 0; i < 5 && w.parentElement; i++) { w = w.parentElement; if (w.querySelector('input, p-select, p-dropdown, textarea')) break; }
            w.style.outline = '4px solid red'; w.style.outlineOffset = '3px';
            const inp = w.querySelector('input, textarea'); l.scrollIntoView({ block: 'center' });
            return { label: l.textContent.trim(), value: inp ? inp.value : (w.innerText || '').replace(/\s+/g, ' ').slice(0, 120) };
          });
        });
        log('Ô Mã QHNS (đã viền đỏ):', JSON.stringify(info));
        await page.waitForTimeout(1000);
        await page.screenshot({ path: `${out}/${tag}-1-o-ma-qhns-vien-do.png` });
      }
      const h = await fitViewport();
      await page.screenshot({ path: `${out}/${tag}-0-form-fullpage.png`, fullPage: true });
      log('Ảnh form: chiều cao nội dung', h);
      await page.setViewportSize({ width: 1600, height: 1000 });
      await page.waitForTimeout(1500);
      if (print === '1') {
        const respP = page.waitForResponse((r) => new RegExp(`/business-minutes/${docId}(/render|\\?includeDocument=true)`).test(r.url()) || /pdf/.test(r.headers()['content-type'] || ''), { timeout: 120000 }).catch(() => null);
        await page.locator('button').filter({ hasText: 'Xem văn bản' }).first().click();
        pathClicked.push('Nút: Xem văn bản');
        const r = await respP;
        if (r) {
          log('RENDER REQ', r.request().method(), r.url().replace(BASE, ''), r.status(), r.headers()['content-type']);
          const buf = await r.body(); let pdf = null;
          if (/pdf/.test(r.headers()['content-type'] || '')) pdf = buf;
          else { try { const j = JSON.parse(buf.toString('utf8')); const b64 = j?.data?.document?.base64Content; if (b64) pdf = Buffer.from(b64, 'base64'); else log('documentError', j?.data?.documentError); } catch { /* bỏ qua */ } }
          if (pdf) { fs.writeFileSync(`${out}/${tag}-ban-in.pdf`, pdf); log('PDF saved', `${tag}-ban-in.pdf`, pdf.length); }
        } else log('KHÔNG thấy request render');
        await page.waitForTimeout(9000);
        await page.screenshot({ path: `${out}/${tag}-2-xem-van-ban.png` });
        const dlg = await page.locator('.p-dialog, [role="dialog"]').last().innerText().catch(() => '');
        log('DIALOG text len', dlg.length, 'includes Mã QHNS =', dlg.includes('Mã QHNS'));
        const tabCur = page.getByText('Bản in theo mẫu hiện tại', { exact: true });
        if (await tabCur.count()) {
          const respC = page.waitForResponse((r) => /render-current-template|\/render/.test(r.url()) && /pdf/.test(r.headers()['content-type'] || ''), { timeout: 120000 }).catch(() => null);
          await tabCur.first().click(); pathClicked.push('Tab: Bản in theo mẫu hiện tại');
          const rc = await respC;
          if (rc) { log('RENDER(mẫu hiện tại)', rc.request().method(), rc.url().replace(BASE, ''), rc.status()); const b = await rc.body(); fs.writeFileSync(`${out}/${tag}-ban-in-mau-hien-tai.pdf`, b); log('PDF saved', `${tag}-ban-in-mau-hien-tai.pdf`, b.length); }
          else log('KHÔNG thấy response PDF sau khi bấm tab mẫu hiện tại (có thể đã nạp sẵn)');
          await page.waitForTimeout(9000);
          await page.screenshot({ path: `${out}/${tag}-3-ban-in-mau-hien-tai.png` });
        }
        log('PATH(full)', pathClicked.join(' → '));
      }
    } catch (e) { log('ERR', tag, e.message.split('\n')[0], '| path:', pathClicked.join(' → ')); await page.screenshot({ path: `${out}/${tag}-err.png` }); }
  }
  log('NON-GET đã đi qua (đọc):', JSON.stringify([...new Set(nonGet)]));
};
