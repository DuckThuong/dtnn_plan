module.exports = async ({ page, log, BASE }) => {
  const out = process.env.OUT;
  const click = async (loc) => { await loc.click(); await page.waitForTimeout(3000); };
  await page.goto(BASE + '/');
  await page.getByText('Quản lý nhập hàng', { exact: true }).first().waitFor({ timeout: 150000 }); await page.waitForTimeout(3000);
  await click(page.getByText('Quản lý nhập hàng', { exact: true }).first());
  await click(page.getByText('Nhập hàng', { exact: true }).first());
  await click(page.getByText('Lương thực', { exact: true }).first());
  await click(page.getByText('Điều chuyển nội bộ', { exact: true }).first());
  const qd = '1311/QĐ-CC-HN';
  const search = page.locator('input[placeholder*="Tìm kiếm"]').first();
  if (!(await page.getByText(qd, { exact: true }).count()) && (await search.count())) { await search.fill(qd); await search.press('Enter'); await page.waitForTimeout(5000); }
  await click(page.getByText(qd, { exact: true }).first());
  await page.getByText('Tiến trình nhập hàng').first().waitFor({ timeout: 120000 }); await page.waitForTimeout(6000);
  await click(page.locator('button[aria-label="Thêm mới BB xác nhận KL CVHT"]').first());
  await page.getByText('Đang xử lý').first().waitFor({ state: 'hidden', timeout: 90000 }).catch(() => {}); await page.waitForTimeout(8000);
  log('URL', page.url().replace(BASE, ''));
  const info = await page.evaluate(() => {
    const labs = [...document.querySelectorAll('label')].filter(l => l.offsetParent);
    return labs.map(l => { let w = l.parentElement; const inp = w && w.querySelector('input, textarea, p-select, p-datepicker, p-autocomplete'); const v = inp ? (inp.value ?? inp.innerText ?? '') : ''; return l.innerText.trim().replace(/\s+/g,' ') + ' => ' + (inp ? inp.tagName : '-') + ':' + String(v).trim().slice(0,50) + (inp && (inp.readOnly||inp.disabled)?' [RO]':''); });
  });
  log(info.join('\n'));
  log('BUTTONS', JSON.stringify(await page.locator('button:visible').allInnerTexts()));
  await page.setViewportSize({ width: 1600, height: 2300 }); await page.waitForTimeout(2000);
  await page.screenshot({ path: out + '/probe-form.png' });
};
