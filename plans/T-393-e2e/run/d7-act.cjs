// D7: mở BBXNKL qua menu (QĐ 1524 → cây → chứng từ), ACT=probe|send|approve. Ghi mọi request ghi + response.
module.exports = async ({ page, log, BASE }) => {
  const out = process.env.OUT; const act = process.env.ACT || 'probe'; const docNo = process.env.DOCNO || 'BBXNKL/0807/2026/CC-HN';
  const writes = [];
  page.on('response', async (r) => {
    const q = r.request();
    if (q.method() !== 'GET' && /\/api\//.test(r.url()) && !/(search|ref-links|row-flags|field-options|render|lookup|options|preview)/.test(r.url())) {
      let t = ''; try { t = (await r.text()).slice(0, 1200); } catch {}
      writes.push(`${q.method()} ${r.url().replace(BASE, '').split('?')[0]} -> ${r.status()} ${t}`);
    }
  });
  const click = async (loc) => { await loc.click(); await page.waitForTimeout(3000); };
  await page.goto(BASE + '/');
  await page.getByText('Quản lý nhập hàng', { exact: true }).first().waitFor({ timeout: 150000 }); await page.waitForTimeout(3000);
  await click(page.getByText('Quản lý nhập hàng', { exact: true }).first());
  await click(page.getByText('Nhập hàng', { exact: true }).first());
  await click(page.getByText('Lương thực', { exact: true }).first());
  await click(page.getByText('Điều chuyển nội bộ', { exact: true }).first());
  const qd = process.env.QD || '1524/QĐ-CC-HN';
  const search = page.locator('input[placeholder*="Tìm kiếm"]').first();
  if (!(await page.getByText(qd, { exact: true }).count()) && (await search.count())) { await search.fill(qd); await search.press('Enter'); await page.waitForTimeout(5000); }
  await click(page.getByText(qd, { exact: true }).first());
  await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(6000);
  const tree = page.locator('cdtnn-process-tree').first();
  await page.screenshot({ path: out + '/d7-tree.png' });
  log('TREE', (await tree.innerText()).replace(/\n+/g, ' | ').slice(0, 800));
  if (!(await tree.getByText(docNo, { exact: false }).count())) {
    const step = tree.getByText('BB xác nhận KL CVHT', { exact: true }).first();
    if (await step.count()) await click(step);
    const sub = tree.getByText(/1525\/QĐ-CC-HN/).first();
    if (!(await tree.getByText(docNo, { exact: false }).count()) && await sub.count()) await click(sub);
  }
  await click(tree.getByText(docNo, { exact: false }).first());
  await page.getByText('Đang xử lý').first().waitFor({ state: 'hidden', timeout: 60000 }).catch(() => {}); await page.waitForTimeout(6000);
  log('URL', page.url().replace(BASE, ''));
  const status = async () => (await page.locator('body').innerText()).match(/(Dự thảo|Chờ duyệt|Đã duyệt|Từ chối|Đã hủy|Chờ ký|Đang chờ[^\n]*)/g);
  log('TRẠNG THÁI DOM trước', JSON.stringify(await status()));
  log('BUTTONS', JSON.stringify((await page.locator('button:visible').allInnerTexts()).map(s => s.trim()).filter(Boolean)));
  await page.setViewportSize({ width: 1600, height: 1400 }); await page.waitForTimeout(1500);
  await page.screenshot({ path: out + `/d7-${act}-0-truoc.png` });
  const btn = async (re) => { const b = page.locator('button:visible').filter({ hasText: re }); log('nút', String(re), await b.count()); return b; };
  if (act === 'send') {
    const b = await btn(/Gửi duyệt|Trình duyệt|Gửi trình/);
    await b.first().click(); await page.waitForTimeout(4000);
    await page.screenshot({ path: out + '/d7-send-1-dialog.png' });
    const dlg = page.locator('[role=dialog]').last();
    log('DIALOG', (await dlg.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 900));
    log('DIALOG options radio', JSON.stringify(await dlg.locator('label, [role=radio]').allInnerTexts().catch(() => [])));
    if (process.env.CONFIRM === '1') {
      await dlg.getByText('Trình duyệt trong hệ thống', { exact: true }).click(); await page.waitForTimeout(2000);
      await page.screenshot({ path: out + '/d7-send-2-chon-noi-bo.png' });
      log('DIALOG sau chọn', (await dlg.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 900));
      await dlg.getByRole('button', { name: 'Xác nhận' }).click(); await page.waitForTimeout(15000);
      await page.screenshot({ path: out + '/d7-send-3-sau-xac-nhan.png' });
      const d2 = page.locator('[role=dialog]:visible');
      log('DIALOG kế tiếp count', await d2.count());
      if (await d2.count()) log('DIALOG kế tiếp', (await d2.last().innerText()).replace(/\s+/g, ' ').slice(0, 1200));
      if (process.env.CONFIRM2 === '1') {
        await d2.last().getByRole('button', { name: 'Xác nhận' }).click(); await page.waitForTimeout(15000);
        await page.screenshot({ path: out + '/d7-send-4-sau-gui.png' });
        log('TOAST', JSON.stringify(await page.locator('.p-toast-message, [class*=toast]').allInnerTexts().catch(() => [])));
        const d3 = page.locator('[role=dialog]:visible'); log('DIALOG sau gửi count', await d3.count());
        if (await d3.count()) log('DIALOG sau gửi', (await d3.last().innerText()).replace(/\s+/g, ' ').slice(0, 800));
      }
      log('TRẠNG THÁI DOM sau', JSON.stringify(await status()));
      log('BUTTONS sau', JSON.stringify((await page.locator('button:visible').allInnerTexts()).map(s => s.trim()).filter(Boolean)));
    }
  }
  if (act === 'approve') {
    const b = await btn(/Phê duyệt|Duyệt/);
    await b.first().click(); await page.waitForTimeout(4000);
    await page.screenshot({ path: out + '/d7-approve-1-dialog.png' });
    const dlg = page.locator('[role=dialog]').last();
    log('DIALOG', (await dlg.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 900));
  }
  log('WRITES\n' + writes.join('\n'));
};

