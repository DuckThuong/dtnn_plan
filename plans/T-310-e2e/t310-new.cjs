// T-310 AC-3/4/5 (CHỈ ĐỌC): vào QUA MENU → QĐ → cây → bấm (+) ở bước → form Tạo mới. KHÔNG Lưu (harness chặn ghi).
// CASES = tag|goodsLabel|methodLabel|qdNo|stepLabel|labelsToCheck(,)|gridHeading ; ...
module.exports = async ({ page, log, BASE }) => {
  const out = __dirname;
  for (const c of (process.env.CASES || '').split(';').filter(Boolean)) {
    const [tag, goods, method, qdNo, stepLabel, labels, grid] = c.split('|');
    const pathClicked = [];
    const click = async (label, loc) => { await loc.click(); pathClicked.push(label); await page.waitForTimeout(3000); };
    log('\n######', tag);
    try {
      await page.setViewportSize({ width: 1600, height: 1000 });
      await page.goto(BASE + '/');
      await page.getByText('Quản lý nhập hàng', { exact: true }).first().waitFor({ timeout: 120000 });
      await page.waitForTimeout(3000);
      await click('Sidebar: Quản lý nhập hàng', page.getByText('Quản lý nhập hàng', { exact: true }).first());
      await click('Sidebar: Nhập hàng', page.getByText('Nhập hàng', { exact: true }).first());
      await click('Loại hàng: ' + goods, page.getByText(goods, { exact: true }).first());
      await click('Hình thức: ' + method, page.getByText(method, { exact: true }).first());
      const search = page.locator('input[placeholder*="Tìm kiếm"]').first();
      if (!(await page.getByText(qdNo, { exact: true }).count()) && (await search.count())) { await search.fill(qdNo); await search.press('Enter'); pathClicked.push('Tìm kiếm: ' + qdNo); await page.waitForTimeout(5000); }
      await click('Danh sách QĐ: click ' + qdNo, page.getByText(qdNo, { exact: true }).first());
      await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 120000 });
      await page.waitForTimeout(6000);
      const tree = page.locator('cdtnn-process-tree').first();
      const stepEl = tree.getByText(stepLabel, { exact: true }).first();
      const ariaBtn = page.locator(`button[aria-label="Thêm mới ${stepLabel}"]`);
      log('aria buttons', await ariaBtn.count());
      let plusLoc = (await ariaBtn.count()) ? ariaBtn.first() : null;
      for (let up = 1; up <= 3 && !plusLoc; up++) {
        const anc = stepEl.locator('xpath=' + Array(up).fill('..').join('/'));
        const cand = anc.locator('[class*="plus"], button, [role="button"]');
        if (await cand.count()) plusLoc = cand.first();
      }
      if (!plusLoc) plusLoc = stepEl;
      log('PLUS html', (await plusLoc.evaluate((e) => e.outerHTML.slice(0, 200)).catch(() => '?')));
      await click('Cây: (+) Thêm mới ở bước ' + stepLabel, plusLoc);
      await page.getByText('Đang xử lý').first().waitFor({ state: 'hidden', timeout: 90000 }).catch(() => {});
      await page.waitForTimeout(9000);
      log('PATH', pathClicked.join(' → '));
      log('URL', page.url().replace(BASE, ''));
      for (const lb of labels.split(',').filter(Boolean)) {
        const info = await page.evaluate((lb) => {
          const els = [...document.querySelectorAll('label, span, div')].filter((e) => e.children.length === 0 && e.textContent.trim().replace(/\s*\*$/, '') === lb);
          return els.map((l) => {
            let w = l; for (let i = 0; i < 5 && w.parentElement; i++) { w = w.parentElement; if (w.querySelector('input, p-select, textarea') || w.innerText.trim() !== l.textContent.trim()) break; }
            w.style.outline = '4px solid red'; w.style.outlineOffset = '3px'; l.scrollIntoView({ block: 'center' });
            const inp = w.querySelector('input, textarea');
            return { value: inp ? inp.value : (w.innerText || '').replace(/\s+/g, ' ').slice(0, 120), hasInput: !!inp, readOnly: inp ? (inp.readOnly || inp.disabled) : 'nhãn-không-có-input' };
          });
        }, lb);
        log(tag, 'Ô', lb, JSON.stringify(info));
        const inp = page.locator(`xpath=//*[normalize-space(text())="${lb}"]/ancestor::*[.//input][1]//input`).first();
        if (await inp.count()) {
          const before = await inp.inputValue();
          await inp.click({ timeout: 3000 }).catch(() => {});
          await page.keyboard.type('99');
          log(tag, lb, 'thử gõ "99": trước =', JSON.stringify(before), 'sau =', JSON.stringify(await inp.inputValue()));
        } else log(tag, lb, 'không có <input> để gõ (hiển thị dạng nhãn) ⇒ không sửa được');
        await page.waitForTimeout(800);
        await page.screenshot({ path: `${out}/${tag}-${lb.replace(/\s+/g, '-')}.png` });
      }
      if (grid) {
        const g = page.getByText(grid).first();
        await g.scrollIntoViewIfNeeded();
        const box = g.locator('xpath=ancestor::*[.//table][1]');
        const vals = await box.locator('table input').evaluateAll((els) => els.map((e) => e.value));
        const contract = await page.evaluate(() => { const l = [...document.querySelectorAll('label, span, div')].find((e) => e.children.length === 0 && /^Số hợp đồng/.test(e.textContent.trim())); if (!l) return null; let w = l; for (let i = 0; i < 5 && w.parentElement; i++) { w = w.parentElement; if (w.innerText.trim() !== l.textContent.trim()) break; } return w.innerText.replace(/\s+/g, ' ').slice(0, 150); });
        log(tag, 'Số hợp đồng:', contract);
        log(tag, grid, 'input values:', JSON.stringify(vals));
        await box.evaluate((el) => { el.style.outline = '4px solid red'; });
        await g.scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
        await page.screenshot({ path: `${out}/${tag}-ben-giao.png` });
      }
    } catch (e) { log('ERR', tag, e.message.split('\n')[0], 'PATH', pathClicked.join(' → ')); await page.screenshot({ path: `${out}/${tag}-err.png` }); }
  }
};
